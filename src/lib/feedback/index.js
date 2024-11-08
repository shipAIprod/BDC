import ddb from '../../modules/DDBConnection';
import BallotError from '../../lib/errors/BallotError';

export const remove = async function (feedbackId) {
  try {
    const { Attributes: feedback } = await ddb.delete({
      TableName: 'feedback',
      Key: {
        feedbackId
      },
      ReturnValues: 'ALL_OLD'
    }).promise();
    return feedback;
  } catch (e) {
    throw new BallotError({ message: e, id: 'REMOVE_FEEDBACK', statusCode: 500 });
  }
};

export const getByPollId = async (pollId) => {
  const feedbacks = [];

  const params = {
    TableName: 'feedback',
    IndexName: 'pollId-receivedTimeStamp-index',
    KeyConditionExpression: 'pollId = :pollId',
    ExpressionAttributeValues: {
      ':pollId': pollId,
    },
  };

  do {
    const { Items, LastEvaluatedKey } = await ddb.query(params).promise();
    feedbacks.push(...Items);
    params.ExclusiveStartKey = LastEvaluatedKey;
  } while (params.ExclusiveStartKey);

  return feedbacks;
};