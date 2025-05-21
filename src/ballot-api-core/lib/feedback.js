const uuid = require('uuid');
const BallotError = require('./BallotError');
const ddb = require('./ddb');
const ddbUtils = require('../ddbUtlis');

/**
 * @typedef {Object} Feedback
 * @property {Number} accountId
 * @property {String} accountIdType
 * @property {String} author
 * @property {String} authorEmail
 * @property {String} authorName
 * @property {String} feedbackId
 * @property {Boolean} isAnonymous
 * @property {String} message
 * @property {Number} pollId
 * @property {Number} receivedTimeStamp
 * @property {String} source
 * @property {String} state
 * @property {String} type
 * @property {Number} userId
 * @property {Number} voteCount
 * @property {Boolean} hasReply
 */

const getFeedbackQueryParams = ({
    pollId,
    userId,
    properties,
    refDateTime,
    order
  }) => {
  let key;
  let sortField;

  key = userId ? 'userId': 'pollId';
  if (properties.selected === 'starred') {
    sortField = properties.sortBy === 'popularity' ? 'voteCount' : 'starredTimeStamp';
  } else if (properties.sortBy === 'popularity') {
    sortField = 'voteCount';
  } else {
    sortField = 'receivedTimeStamp';
  }

  const params = {
    TableName: 'feedback',
    IndexName: `${key}-${sortField}-index`,
    ScanIndexForward: false,
    KeyConditionExpression: `${key} = :${key} and ${sortField}`,
    ExpressionAttributeValues: {
      [`:${key}`]: userId || pollId,
      ':dTime': refDateTime,
      ':cacheBreakParam': (new Date).getTime().toString(16),
    },
    ExpressionAttributeNames: {}
  };

  params.FilterExpression = '';
  if (properties.selected) {
    params.FilterExpression = '#state = :st';
    params.ExpressionAttributeNames['#state'] = 'state';
    params.ExpressionAttributeValues[':st'] = properties.selected;
  } else {
    properties.excludedStates = ['profane', 'archived'];
  }

  if (properties.excludedStates) {
    const filterExpressionArray = [];
    properties.excludedStates.forEach((state, index) => {
      filterExpressionArray.push(`#state <> :st${index+1}`);
      params.ExpressionAttributeValues[`:st${index+1}`] = state;
    });
    params.FilterExpression = `${params.FilterExpression ? `${params.FilterExpression} AND `: ''}${filterExpressionArray.join(' AND ')}`;
    params.ExpressionAttributeNames['#state'] = 'state';
  }

  if (properties.type) {
    params.FilterExpression = `${params.FilterExpression ? `${params.FilterExpression} AND `: ''}#type = :type`;
    params.ExpressionAttributeNames['#type'] = 'type';
    params.ExpressionAttributeValues[':type'] = properties.type;
  }
  if (properties.pollId) {
    params.FilterExpression = `${params.FilterExpression ? `${params.FilterExpression} AND `: ''}#pollId = :pollId`;
    params.ExpressionAttributeNames['#pollId'] = 'pollId';
    params.ExpressionAttributeValues[':pollId'] = properties.pollId;
  }

  if (order && order === 'oldest') {
    params.KeyConditionExpression += ' < :dTime';
  } else {
    params.KeyConditionExpression += ' > :dTime';
  }

  const cacheBreakExpression = 'author <> :cacheBreakParam';
  if(params.FilterExpression) {
    params.FilterExpression += ' AND ';
  }
  params.FilterExpression += cacheBreakExpression;

  if (Object.keys(params).length === 0 && params.constructor === Object) {
    delete params.ExpressionAttributeNames;
  }
  return params;
};

const getFeedback = async (params) => {
  try {
    const {
      Items: data
    } = await ddb.query(params).promise();
    return data;
  } catch(e) {
    throw new BallotError({
      message: e,
      id: 'GET_FEEDBACK_DDB_QUERY',
      statusCode: 500
    });
  }
};

/**
 * Get feedbacks
 * @param {Object} params
 * @param {Number=} params.pollId
 * @param {Number=} params.userId
 * @param {*=} params.properties
 * @param {Number=} params.refDateTime
 * @param {(String|Boolean)=} params.order
 * @param {Number=} params.limit
 * @returns {Promise<Feedback[]>}
 */
exports.list = async ({ pollId, userId, properties, refDateTime, order, limit }) => {
  try {
    if(!pollId && !userId) {
      throw new Error('Missing inputs');
    }

    refDateTime = isNaN(+refDateTime) ? 0 : +refDateTime;
    properties = properties || {};
    limit = limit || 100;
    order = order || false;

    const params = getFeedbackQueryParams({
      pollId,
      userId,
      properties,
      refDateTime,
      order
    });

    return await ddbUtils.collectDDBItems({ params, limit });
  } catch(e) {
    throw new BallotError({
      message: e,
      id: 'FEEDBACK_LIST',
      statusCode: 400
    });
  }
};

exports.getFeedbackById = async (feedbackId) => {
  try {
    const {
      Item: data
    } = await ddb.get({
      TableName: 'feedback',
      Key: {
        feedbackId
      }
    }).promise();
    return data;
  } catch (e) {
    throw new BallotError({
      message: e,
      id: 'GET_FEEDBACK_ID',
      statusCode: 500
    });
  }
};

exports.markHasReply = async (feedbackId) => {
  try {
    return await ddb.update({
      TableName: 'feedback',
      Key: {
        feedbackId
      },
      UpdateExpression: 'SET hasReply = :hasReply',
      ExpressionAttributeValues: {
        ':hasReply': 1
      },
      ReturnValues: 'ALL_NEW'
    }).promise();
  } catch (e) {
    throw new BallotError({
      message: e,
      id: 'MARK_HAS_REPLY',
      statusCode: 400
    });
  }
};

exports.getRepliesForFeedback = async (feedbackId) => {
  try {
    if (!feedbackId) return [];

    const params = {
      TableName: 'feedback',
      IndexName: 'parentFeedbackId-receivedTimeStamp-index',
      KeyConditionExpression: `parentFeedbackId = :feedbackId`,
      ExpressionAttributeValues: {
        ':feedbackId': feedbackId
      }
    };

    const replies = [];

    do {
      const { Items, LastEvaluatedKey } = await ddb.query(params).promise();

      replies.push(...Items);
      params.ExclusiveStartKey = LastEvaluatedKey;
    } while (params.ExclusiveStartKey);

    return replies;
  } catch (e) {
    throw new BallotError({
      message: e,
      id: 'GET_REPLIES_FOR_FEEDBACK',
      statusCode: 500
    });
  }
};

exports.saveReply = async ({ parentFeedbackId, accountId, message }) => {
  try {
    return await ddb.put({
      TableName: 'feedback',
      Item: {
        feedbackId: uuid.v4(),
        parentFeedbackId,
        accountId,
        message,
        receivedTimeStamp: new Date().getTime()
      }
    }).promise();
  } catch (e) {
    throw new BallotError({
      message: e,
      id: 'SAVE_REPLY',
      statusCode: 500
    });
  }
};

exports.getVoterQuestions = async ({ voterId, limit, receivedTimeStamp = 0 }) => {
  try {
    const params = {
      TableName: 'feedback',
      IndexName: 'author-receivedTimeStamp-index',
      KeyConditionExpression: 'author = :voterId AND receivedTimeStamp > :dTime',
      ScanIndexForward: false,
      ExpressionAttributeValues: {
        ':voterId': voterId,
        ':dTime': receivedTimeStamp
      }
    };
    return await ddbUtils.collectDDBItems({ params, limit });
  } catch (e) {
    throw new BallotError({
      message: e,
      id: 'GET_VOTER_QUESTIONS',
      statusCode: 500
    });
  }
};

exports.getVoterQuestionCount = async ({ voterId, userId }) => {
  try {
    const { Count: count } = await ddb.query({
      TableName: 'feedback',
      IndexName: 'userId-receivedTimeStamp-index',
      Select: 'COUNT',
      KeyConditionExpression: 'userId = :userId AND receivedTimeStamp > :dTime',
      FilterExpression: 'author = :voterId',
      ExpressionAttributeValues: {
        ':userId': userId,
        ':voterId': voterId,
        ':dTime': 0
      },
    }).promise();
    return count || 0;
  } catch (e) {
    throw new BallotError({
      message: e,
      id: 'GET_VOTER_QUESTION_COUNT',
      statusCode: 500
    });
  }
};

exports.getVoterAnswersCount = async ({ voterId, userId, pollId }) => {
  try {
    const { Count: count } = await ddb.query({
      TableName: 'feedback',
      IndexName: 'userId-receivedTimeStamp-index',
      Select: 'COUNT',
      KeyConditionExpression: 'userId = :userId AND receivedTimeStamp > :dTime',
      FilterExpression: 'author = :voterId AND pollId = :pollId',
      ExpressionAttributeValues: {
        ':userId': userId,
        ':voterId': voterId,
        ':dTime': 0,
        ':pollId': +pollId
      }
    }).promise();
    return count || 0;
  } catch (e) {
    throw new BallotError({
      message: e,
      id: 'GET_VOTER_ANSWERS_COUNT',
      statusCode: 500
    });
  }
};

/**
 * Get feedbacks by pollId
 * @param {Number} pollId
 * @returns {Promise<Feedback[]>}
 */
exports.getFeedbacksByPollId = async (pollId) => {
  try {
    const params = {
      TableName: 'feedback',
      IndexName: 'pollId-receivedTimeStamp-index',
      KeyConditionExpression: 'pollId = :pollId',
      ExpressionAttributeValues: {
      ':pollId': +pollId,
      },
    };

    const feedbacks = [];

    do {
      const { Items, LastEvaluatedKey } = await ddb.query(params).promise();
      feedbacks.push(...Items);
      params.ExclusiveStartKey = LastEvaluatedKey;
    } while (params.ExclusiveStartKey)

    return feedbacks;
  } catch (err) {
    throw new BallotError({
      message: err,
      id: 'GET_FEEDBACKS_BY_POLL_ID',
      statusCode: 500
    });
  }
};

exports.getVoterAnswersCount = async ({ voterId, userId, pollId }) => {
  try {
    const { Count: count } = await ddb.query({
      TableName: 'feedback',
      IndexName: 'userId-receivedTimeStamp-index',
      Select: 'COUNT',
      KeyConditionExpression: 'userId = :userId AND receivedTimeStamp > :dTime',
      FilterExpression: 'author = :voterId AND pollId = :pollId',
      ExpressionAttributeValues: {
        ':userId': userId,
        ':voterId': voterId,
        ':dTime': 0,
        ':pollId': +pollId
      }
    }).promise();
    return count || 0;
  } catch (e) {
    throw new BallotError({
      message: e,
      id: 'GET_VOTER_ANSWERS_COUNT',
      statusCode: 500
    });
  }
};
