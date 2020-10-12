import ddb from '../../modules/DDBConnection';
import BallotError from '../../lib/errors/BallotError';

export const remove = async function (feedbackId) {
  try {
    return await ddb.delete({
      TableName: 'feedback',
      Key: {
        feedbackId,
      },
    }).promise();
  } catch (e) {
    throw new BallotError({ message: e, id: 'REMOVE_FEEDBACK', statusCode: 500 });
  }
}
