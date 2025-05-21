const ddb = require('./ddb');
const uuid = require('uuid');
const BallotError = require('./BallotError');
const TableName = 'vote-logs';

exports.getPollsByVoterId = async (voterId) => {
  try {
    const {
      Items: logs
    } = await ddb.query({
      TableName,
      KeyConditionExpression: "voterId = :voterId",
      ProjectionExpression: "pollId",
      ExpressionAttributeValues: {
        ":voterId": voterId
      },
    }).promise();
    return logs || [];
  } catch (e) {
    throw new BallotError({
      id: 'GET_POLLS_BY_VOTER_ID',
      message: e,
      statusCode: 500
    });
  }
};

exports.insertVoteStartTimeStamp = async ({ voterId, pollId, accountName }) => {
  try {
    const voteId = uuid.v4();
    await ddb.put({
      TableName,
      Item: {
        voterId,
        voteId,
        pollId,
        startTimestamp: new Date().getTime(),
        accountName
      }
    }).promise();
    return voteId;
  } catch (e) {
    throw new BallotError({
      id: 'INSERT_VOTE_START_TIMESTAMP',
      message: e,
      statusCode: 500
    });
  }
};

exports.updateVoteStartTimeStamp = async ({ voterId, voteId }) => {
  try {
    await ddb.update({
      TableName,
      Key: {
        voterId,
        voteId
      },
      UpdateExpression: 'set startTimestamp = :startTimestamp',
      ExpressionAttributeValues: {
        ':startTimestamp': new Date().getTime()
      },
      ConditionExpression: 'attribute_exists(voteId)',
      ReturnValues: 'UPDATED_NEW'
    }).promise();
    return voteId;
  } catch (e) {
    throw new BallotError({
      id: 'UPDATE_VOTE_START_TIMESTAMP',
      message: e,
      statusCode: 500
    });
  }
};

exports.getLogEntry = async ({ voterId, voteId }) => {
  try {
    const {
      Item: log
    } = await ddb.get({
      TableName,
      Key: {
        voterId,
        voteId
      }
    }).promise();
    return log || null;
  } catch (e) {
    throw new BallotError({
      id: 'GET_LOG_ENTRY',
      message: e,
      statusCode: 500
    });
  }
};

exports.hasVotedForOption = async ({ voterId, optionId }) => {
  try {
    const {
      Items: logs
    } = await ddb.query({
      TableName,
      IndexName: 'option-id-index',
      KeyConditionExpression: 'voterId = :voterId and optionId = :optionId',
      ExpressionAttributeValues: {
        ':voterId': voterId,
        ':optionId': +optionId
      },
    }).promise();
    return logs.length > 0;
  } catch (e) {
    throw new BallotError({
      id: 'HAS_VOTED_FOR_OPTION',
      message: e,
      statusCode: 500
    });
  }
};

exports.log = async ({ voterId, voteId, optionId, weight, points = 0, endTimeStamp, answer }) => {
  try {
    let UpdateExpression = 'SET points = :points, weight = :weight, endTimeStamp = :endTimeStamp';
    const ExpressionAttributeValues = {
      ':weight': weight,
      ':points': points,
      ':endTimeStamp': endTimeStamp
    }
    if (optionId) {
      UpdateExpression += ', optionId = :optionId';
      ExpressionAttributeValues[':optionId'] = optionId;
    }
    if (answer) {
      UpdateExpression += ', answer = :answer';
      ExpressionAttributeValues[':answer'] = answer;
    }
    await ddb.update({
      TableName,
      Key: {
        voterId,
        voteId
      },
      UpdateExpression,
      ExpressionAttributeValues,
      ConditionExpression: 'attribute_exists(voteId)',
      ReturnValues: 'ALL_NEW'
    }).promise();
    return endTimeStamp;
  } catch (e) {
    throw new BallotError({
      id: 'LOG_VOTE',
      message: e,
      statusCode: 500
    });
  }
};

// @todo: this index doesn't exist on this table....
exports.getTopVotesForPoll = async ({ pollId, limit }) => {
  try {
    const {
      Items: logs
    } = await ddb.query({
      TableName,
      IndexName: 'pollId-index',
      Limit: limit,
      KeyConditionExpression: 'pollId = :pollId and points > :points',
      ExpressionAttributeValues: {
        ':pollId': +pollId,
        ':points': 0
      },
      ScanIndexForward: false
    }).promise();
    return logs || [];
  } catch (e) {
    throw new BallotError({
      message: e,
      id: 'GET_TOP_VOTES_FOR_POLL',
      statusCode: 400
    });
  }
};

exports.getUserVotesByPollId = async ({ voterId, pollId }) => {
  try {
    const {
      Items: votes
    } = await ddb.query({
      TableName,
      IndexName: 'poll-id-index',
      KeyConditionExpression: "voterId = :voterId and pollId = :pollId",
      ExpressionAttributeValues: {
        ":voterId": voterId,
        ":pollId": +pollId,
      },
    }).promise();
    return votes;
  } catch (e) {
    throw new BallotError({
      message: e,
      id: 'GET_VOTE_LOGS_BY_POLL_ID',
      statusCode: 500
    });
  }
};

exports.getUserLastVoteByPollId = async ({ voterId, pollId }) => {
  try {
    const {
      Items: votes
    } = await ddb.query({
      TableName,
      IndexName: 'poll-id-index',
      KeyConditionExpression: "voterId = :voterId and pollId = :pollId",
      ExpressionAttributeValues: {
        ":voterId": voterId,
        ":pollId": +pollId,
      },
    }).promise();
    const filteredVotes = votes.filter(vote => vote.optionId || vote.answer);
    if (filteredVotes) {
      return filteredVotes.sort((a,b) =>
        (b.endTimeStamp > a.endTimeStamp) ? -1 : ((a.endTimeStamp > b.endTimeStamp) ? 1 : 0)
      )[0];
    }
    return null;
  } catch (e) {
    throw new BallotError({
      message: e,
      id: 'GET_VOTE_LOGS_BY_POLL_ID',
      statusCode: 500
    });
  }
};

/**
 * @typedef {Object} VoteLog
 * @property {String} voterId
 * @property {Number} pollId
 * @property {String} accountName
 * @property {String} dateTime
 * @property {Number} optionId
 * @property {Number} weight
 */
const getVoteLogsFromDDB = async ({ pollId, exclusiveStartKey }) => {
  try {
    const params = {
      TableName,
      FilterExpression: '#pollId = :pollId',
      ProjectionExpression: 'voterId, pollId, optionId, #dateTime',
      ExpressionAttributeNames: {
        '#pollId': 'pollId',
        '#dateTime': 'dateTime'
      },
      ExpressionAttributeValues: {
        ':pollId': +pollId
      }
    };
    if (exclusiveStartKey) {
      params.ExclusiveStartKey = exclusiveStartKey;
    }
    return await ddb.scan(params).promise();
  } catch (e) {
    throw new BallotError({
      message: e,
      id: 'GET_VOTE_LOGS',
      statusCode: 500
    });
  }
};

/**
 * Get vote logs
 * @param {Number} pollId
 * @returns {Promise<VoteLog[]>}
 */
exports.getVoteLogs = async (pollId) => {
  try {
    let exclusiveStartKey = null;
    const logs = [];
    do {
      const {
        Items: rows,
        LastEvaluatedKey
      } = await getVoteLogsFromDDB({
        pollId,
        exclusiveStartKey
      });
      logs.push(...rows);
      exclusiveStartKey = LastEvaluatedKey;
    } while (exclusiveStartKey);
    return logs;
  } catch (e) {
    throw new BallotError({
      message: e,
      id: 'GET_POLL_VOTERS',
      statusCode: 500
    });
  }
};

exports.getVoteLogsByAccountName = async (accountName) => {
  try {
    const params = {
      TableName,
      KeyConditionExpression: 'accountName = :accountName',
      IndexName: 'account-name-index',
      ExpressionAttributeValues: {
        ':accountName': accountName,
      },
    };

    const logs = [];

    do {
      const { Items, LastEvaluatedKey } = await ddb.query(params).promise();
      logs.push(...Items);
      params.ExclusiveStartKey = LastEvaluatedKey
    } while (params.ExclusiveStartKey);

    return logs;
  } catch (e) {
    throw new BallotError({
      message: e,
      id: 'GET_POLL_VOTERS',
      statusCode: 500
    });
  }
};
