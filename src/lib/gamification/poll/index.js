import ddb from '../../../modules/DDBConnection';
import BallotError from '../../errors/BallotError';

const getVoteLogsFromDDB = async ({ pollId, exclusiveStartKey }) => {
  try {
    const params = {
      TableName: 'vote-logs',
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

export const getVoterInfo = async (voterId) => {
  try {
    return await ddb.get({
      Key: {
        userId: voterId
      },
      TableName: `serverless-authentication-users-${process.env.SLS_ENV}`
    })
    .promise()
    .then(({ Item }) =>
      Item
    );
  } catch (e) {
    throw new BallotError({
      message: e,
      id: 'GET_VOTER_INFO',
      statusCode: 500
    });
  }
};

export const getVoteLogs = async (pollId) => {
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