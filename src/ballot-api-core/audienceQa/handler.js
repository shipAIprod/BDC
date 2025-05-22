const uuid = require('uuid');
const docClient = require('../lib/ddb');
const publishToSNS = require('../publishToSNS');
const BallotError = require('../lib/BallotError');
const errorHandler = require('../lib/errorHandler');
const userLib = require('../lib/user');
const feedbackLib = require('../lib/feedback');
const featureLib = require('../lib/feature');
const client = require('../lib/client');
const response = require('../lib/response');

const publishToSNSPromise = (action, poll) => new Promise((y, n) =>
  publishToSNS(action, poll, (err) =>
    err ? n(err) : y()
  )
);

const getFeedbackVotes = (feedbackId, voterId) =>
  docClient.query({
    TableName: 'feedback-voters',
    IndexName: 'voterId-feedbackId-index',
    KeyConditionExpression: 'voterId = :voterId AND feedbackId = :feedbackId',
    ExpressionAttributeValues: {
      ':voterId': voterId,
      ':feedbackId': feedbackId
    },
  }).promise();

const updateVoteCount = (voterId, feedbackId, voteCount = 1) => {
  voteCount = !isNaN(+voteCount) && [-1, 1].indexOf(+voteCount) !== -1 ? +voteCount : 0;
  return docClient.update({
    TableName: 'feedback',
    Key: {
      feedbackId
    },
    UpdateExpression: 'SET voteCount = voteCount + :incr',
    ConditionExpression: 'author <> :voterId and voteCount >= :l',
    ExpressionAttributeValues: {
      ':incr': voteCount,
      ':voterId': voterId,
      ':l': voteCount === -1 ? 1 : -1
    },
    ReturnValues: 'ALL_NEW'
  }).promise();
};

const saveVoter = (voterId, feedbackId) =>
  docClient.put({
    TableName: 'feedback-voters',
    Item: {
      voteId: uuid.v4(),
      voterId,
      feedbackId,
      dateTime: (new Date()).toUTCString()
    }
  }).promise();

const removeVote = (voteId) =>
  docClient.delete({
    TableName: 'feedback-voters',
    Key: {
      voteId
    }
  }).promise();

const getFeedbacksVotedByUser = (voterId) =>
  docClient.query({
    TableName: 'feedback-voters',
    IndexName: 'voterId-feedbackId-index',
    KeyConditionExpression: 'voterId = :voterId',
    ExpressionAttributeValues: {
      ':voterId': voterId
    },
  }).promise();

exports.voteForFeedback = async function (event, res) {
  try {
    if (!event.body) {
      return res.json(response.success({}));
    }
    const {
      voterId,
      feedbackId,
      voteCount
    } = JSON.parse(event.body);
    const returnData = {};
    if (!voterId || !feedbackId || !voteCount) {
      throw new BallotError({
        message: 'Missing parameters',
        id: 'VOTE_FOR_FEEDBACK',
        statusCode: 400
      });
    }
    const feedback = await feedbackLib.getFeedbackById(feedbackId);
    if (!feedback) {
      throw new BallotError({
        message: 'Feedback not found',
        id: 'VOTE_FOR_FEEDBACK',
        statusCode: 404
      });
    }
    if (feedback.author === voterId) {
      throw new BallotError({
        message: 'You are not allowed to vote for your own question',
        id: 'VOTE_FOR_FEEDBACK',
        statusCode: 400
      });
    }
    const feedbackVotes = await getFeedbackVotes(feedbackId, voterId);
    if (feedbackVotes.Count && +voteCount === 1) {
      throw new BallotError({
        message: 'You are allowed to vote only once',
        id: 'VOTE_FOR_FEEDBACK',
        statusCode: 400
      });
    }
    const { accountName } = feedback.userId ? await userLib.getById(feedback.userId) : '';
    const { Attributes: data } = await updateVoteCount(voterId, feedbackId, voteCount);
    if ((data || {}).feedbackId) {
      if (+voteCount === 1) {
        await saveVoter(voterId, feedbackId);
        returnData.voteAdded = true;
      } else if (+voteCount === -1 && feedbackVotes.Count && feedbackVotes.Items[0].voteId) {
        await removeVote(feedbackVotes.Items[0].voteId);
        returnData.voteRemoved = true;
      }
    }
    accountName && await client.broadcast({ resource: 'user', instance: accountName, event: 'feedback', data: {
      delta: true,
      set: [{
        action: 'vote',
        feedbackId,
        voterId,
        feedback: data,
        ...returnData
      }]
    }});
    return res.json(response.success(returnData));
  } catch (e) {
    await errorHandler(e);
    return res.json(response.failure(e));
  }
};

exports.feedbackListVotedByUser = async (event, res) => {
  try {
    const { voterId } = event.pathParameters;
    if (!voterId) {
      throw new BallotError({
        message: 'Missing parameters',
        id: 'FEEDBACK_LIST_VOTED_BY_USER',
        statusCode: 400
      });
    }
    const list = await getFeedbacksVotedByUser(voterId);
    return res.json(response.success(list));
  } catch (e) {
    await errorHandler(e);
    return res.json(response.failure(e));
  }
};

exports.getList = async (event, res) => {
  try {
    console.log('event', event);
    const authData = (event.requestContext || {}).authorizer || {};
    let userId = +authData.principalId || null;
    const { accountName } = event.pathParameters || {};
    if (!userId && !accountName) {
      throw new BallotError({
        message: 'Unauthorized',
        id: 'AUDIENCE_QA_GET_LIST',
        statusCode: 401
      });
    }
    const {
      pollId,
      refDateTime,
      order,
      type,
      sortBy,
      checkModeration,
      limit,
      selected,
      replies
    } = event.queryStringParameters || {};

    const stateExpression = selected ? { selected } : {};
    if (pollId && !isNaN(+pollId)) {
      stateExpression.pollId = +pollId;
    }

    if (type) {
      stateExpression.type = type;
    }

    if (sortBy) {
      stateExpression.sortBy = sortBy;
    }

    if (!userId && accountName) {
      const user = await userLib.getByAccountName(accountName);
      userId = +user.userId;
    }

    // @todo: Doesn't this allow the enduser to override moderation?
    if (checkModeration === 'true') {
      const moderationEnabled = await featureLib.isFeatureEnabled({
        name: 'feedbackModerationEnabled',
        userId
      });
      if (moderationEnabled) {
        stateExpression.selected = 'starred';
      }
    }
    const feedbacks = await feedbackLib.list({
      userId,
      properties: stateExpression,
      refDateTime: refDateTime,
      order,
      limit
    });
    if (replies) {
      await Promise.all(feedbacks.map(async (feedback) => {
        if (feedback.hasReply) {
          feedback.children = await feedbackLib.getRepliesForFeedback(feedback.feedbackId);
        }
      }));
    }
    return res.json(response.success(feedbacks));
  } catch (e) {
    await errorHandler(e);
    return res.json(response.failure(e));
  }
};

const getCountQueryParams = ({ 
  userId, 
  pollId, 
  type, 
  checkProfanity, 
  checkArchived, 
  hasVote, 
  moderationEnabled, 
  LastEvaluatedKey }) => {
  const params = {
    TableName: 'feedback',
    IndexName: 'userId-receivedTimeStamp-index',
    Select: 'COUNT',
    KeyConditionExpression: 'userId = :userId',
    ExpressionAttributeValues: {
      ':userId': +userId,
    },
    ExpressionAttributeNames: {},
    ConditionExpression: 'attribute_not_exists(parentFeedbackId)',
  };
  if (LastEvaluatedKey) {
    params.ExclusiveStartKey = LastEvaluatedKey;
  }

  if (pollId && !isNaN(+pollId)) {
    params.FilterExpression = '#pollId = :pollId';
    params.ExpressionAttributeNames['#pollId'] = 'pollId';
    params.ExpressionAttributeValues[':pollId'] = +pollId;
  }

  if (type) {
    if (params.FilterExpression) {
      params.FilterExpression += ' AND #type = :type';
    } else {
      params.FilterExpression = '#type = :type';
    }
    params.ExpressionAttributeNames['#type'] = 'type';
    params.ExpressionAttributeValues[':type'] = type;
  }

  if (moderationEnabled) {
    if (params.FilterExpression) {
      params.FilterExpression += ' AND #state = :st';
    } else {
      params.FilterExpression = '#state = :st';
    }
    params.ExpressionAttributeNames['#state'] = 'state';
    params.ExpressionAttributeValues[':st'] = 'starred';
  } else {
    const excludedStates = [];
    if (checkProfanity) {
      excludedStates.push('profane');
    }
    if (checkArchived) {
      excludedStates.push('archived');
    }
    if (excludedStates) {
      const filterExpressionArray = [];
      excludedStates.forEach((state, index) => {
        filterExpressionArray.push(`#state <> :st${index+1}`);
        params.ExpressionAttributeValues[`:st${index+1}`] = state;
      });
      params.FilterExpression = `${params.FilterExpression ? `${params.FilterExpression} AND `: ''}${filterExpressionArray.join(' AND ')}`;
      params.ExpressionAttributeNames['#state'] = 'state';
    }
  }

  if (hasVote) {
    if (params.FilterExpression) {
      params.FilterExpression += ' AND #voteCount > :voteCount';
    } else {
      params.FilterExpression = '#voteCount > voteCount';
    }
    params.ExpressionAttributeNames['#voteCount'] = 'voteCount';
    params.ExpressionAttributeValues[':voteCount'] = 0;
  }
  if (Object.keys(params).length === 0 && params.constructor === Object) {
    delete params.ExpressionAttributeNames;
  }
  return params;
};

const getCountService = async ({ userId, pollId, type, checkProfanity, checkArchived, hasVote, moderationEnabled, continueKey }) => {
  try {
    const params = getCountQueryParams({
      userId,
      pollId,
      type,
      checkProfanity,
      checkArchived,
      hasVote,
      moderationEnabled,
      LastEvaluatedKey: continueKey
    });
    return (await docClient.query(params).promise());
  } catch (e) {
    throw new BallotError({ message: e, id: 'GET_COUNT', statusCode: 400 });
  }
};

const getCount = async ({ userId, pollId, type, checkProfanity, checkArchived, hasVote, moderationEnabled, continueKey }, count = 0) => {
  const data = await getCountService({ userId, pollId, type, checkProfanity, checkArchived, hasVote, moderationEnabled, continueKey });
  count += (!data || !data.Count) ? 0 : +data.Count;
  if (data.LastEvaluatedKey) {
    await getCount({
      userId,
      pollId,
      type,
      checkProfanity,
      checkArchived,
      hasVote,
      moderationEnabled,
      continueKey: data.LastEvaluatedKey
    }, count);
  } else {
    return count;
  }
};

exports.getFeedbackCount = async (event, res) => {
  try {
    const {
      pathParameters: {
        accountName
      },
      queryStringParameters: {
        pollId,
        type,
        checkProfanity,
        checkArchived,
        hasVote
      }
    } = event;
    if (!accountName || typeof accountName !== 'string') {
      throw new BallotError({
        message: 'Missing parameters',
        id: 'GET_FEEDBACK_COUNT',
        statusCode: 400
      });
    }
    const user = await userLib.getByAccountName(accountName);
    const {
      userId,
      feedbackModerationEnabled: moderationEnabled
    } = user;
    return res.json(response.success(await getCount({
      userId,
      pollId,
      moderationEnabled,
      type: type || '',
      checkProfanity: checkProfanity || true,
      checkArchived: checkArchived || true,
      hasVote: hasVote === 'true' || false
    })));
  } catch (e) {
    await errorHandler(e);
    return res.json(response.failure(e));
  }
};

const allowedToReply = async (feedbackId, accountId) => {
  try {
    const feedback = await feedbackLib.getFeedbackById(feedbackId);
    if ((feedback || {}).accountId !== +accountId) {
      throw new BallotError({
        message: 'Unauthorized',
        id: 'NOT_ALLOWED_TO_REPLY',
        statusCode: 401
      });
    }
  } catch (e) {
    await errorHandler(e);
    return response.failure(e);
  }
};

exports.replyToQuestion = async (event, res) => {
  try {
    const {
      message,
      feedbackId,
      accountId,
      accountName
    } = JSON.parse(event.body);

    if (!accountId || isNaN(Number(accountId))) {
      throw new BallotError({
        message: 'Unauthorized',
        id: 'REPLY_TO_QUESTION',
        statusCode: 401
      });
    }
    if (!feedbackId || !message) {
      throw new BallotError({
        message: 'Missing parameters',
        id: 'REPLY_TO_QUESTION',
        statusCode: 400
      });
    }
    await allowedToReply(feedbackId, accountId);
    await publishToSNSPromise({
      accountId,
      userId: accountId,
      voterId: accountId,
      accountIdType: 'userId',
      pollId: -1,
      accountName,
      source: 'source',
      parentFeedbackId: feedbackId,
      feedback: message,
      type: ['Feedback'],
    }, null);
    await feedbackLib.markHasReply(feedbackId);
    return res.json(response.success());
  } catch (e) {
    await errorHandler(e);
    return res.json(response.failure(e));
  }
};

exports.getRepliesForFeedback = async (event, res) => {
  try {
    const {
      feedbackId
    } = event.pathParameters;

    if (!feedbackId) {
      throw new BallotError({
        message: 'Missing parameters',
        id: 'GET_REPLY_FOR_FEEDBACK',
        statusCode: 400
      });
    }
    return res.json(response.success(await feedbackLib.getRepliesForFeedback(feedbackId)));
  } catch (e) {
    await errorHandler(e);
    return res.json(response.failure(e));
  }
};

exports.getVoterQuestionsWithReplies = async (event, res) => {
  try {
    const {
      pathParameters: {
        accountName,
        voterId
      },
      queryStringParameters: {
        receivedTimeStamp,
        limit
      }
    } = event;

    const pageLimit = !limit || isNaN(+limit) ? 20 : +limit;
    if (!accountName || typeof accountName !== 'string' || !voterId || isNaN(+receivedTimeStamp)) {
      throw new BallotError({
        message: 'Missing parameters',
        id: 'GET_VOTER_QUESTIONS_WITH_REPLIES',
        statusCode: 400
      });
    }
    const questions = await feedbackLib.getVoterQuestions({ voterId, limit: pageLimit, receivedTimeStamp: +receivedTimeStamp });
    await Promise.all(questions.map(async (question) => {
      if (question.hasReply) {
        question.children = await feedbackLib.getRepliesForFeedback(question.feedbackId);
      }
    }));
    return res.json(response.success(questions));
  } catch (e) {
    await errorHandler(e);
    return res.json(response.failure(e));
  }
};

exports.getVoterQuestionCount = async (event, res) => {
  try {
    const {
      pathParameters: {
        accountName,
        voterId
      }
    } = event;
    if (!accountName || typeof accountName !== 'string' || !voterId) {
      throw new BallotError({
        message: 'Missing parameters',
        id: 'GET_VOTER_QUESTION_COUNT',
        statusCode: 400
      });
    }
    const user = await userLib.getByAccountName(accountName);
    if (!user) {
      throw new BallotError({
        message: 'User not found',
        id: 'GET_VOTER_QUESTION_COUNT',
        statusCode: 404
      });
    }
    return res.json(response.success(await feedbackLib.getVoterQuestionCount({ voterId, userId: +user.userId })));
  } catch (e) {
    await errorHandler(e);
    return res.json(response.failure(e));
  }
};
