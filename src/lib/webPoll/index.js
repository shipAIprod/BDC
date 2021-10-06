import ddb from '../../modules/DDBConnection';
import BallotError from '../../lib/errors/BallotError';

export const getByPollId = async (pollId) => {
  try {
    const { Item: data } = await ddb.get({
      TableName: 'web-poll',
      Key: {
        pollId: +pollId
      }
    }).promise();
    return data || null;
  } catch (e) {
    throw new BallotError({ message: e, id: 'GET_WEB_POLL_BY_ID', statusCode: 400 });
  }
};

export const stopPoll = async (pollId) => {
  try {
    return await ddb.update({
      TableName: 'web-poll',
      Key: {
        pollId: +pollId
      },
      UpdateExpression: 'SET isActive = :isActive, stopTimeStamp = :stopTimeStamp',
      ExpressionAttributeValues: {
        ':isActive': false,
        ':stopTimeStamp': new Date().getTime()
      },
      ReturnValues: 'ALL_NEW'
    }).promise();
  } catch (e) {
    throw new BallotError({ message: e, id: 'STOP_DDB_POLL', statusCode: 400 });
  }
};

export const setPollStreamStart = async (pollId) => {
  try {
    return await ddb.update({
      TableName: 'web-poll',
      Key: {
        pollId
      },
      UpdateExpression: 'SET streamingStart = :streamingStart',
      ExpressionAttributeValues: {
        ':streamingStart': new Date().getTime()
      },
      ReturnValues: 'ALL_NEW'
    }).promise();
  } catch (e) {
    throw new BallotError({
      message: e,
      id: 'SET_POLL_STREAM_START',
      statusCode: 500
    });
  }
};
