import ddb from '../../modules/DDBConnection';
import BallotError from '../errors/BallotError';
import PollSettings from '../../models/poll_settings';

export const getActivePollIdByUserId = async (userId) => {
  try {
    const { Items: [ activePollIds ] }  = await ddb.query({
      TableName: 'active-poll-ids',
      KeyConditionExpression: 'userId = :userId',
      IndexName: 'user-id',
      ExpressionAttributeValues: {
        ':userId': userId
      }
    }).promise();
    return activePollIds;
  } catch (e) {
    throw new BallotError({ message: e, id: 'GET_ACTIVE_POLL_ID_BY_USER_ID', statusCode: 400 });
  }
};

export const assignPresentationBackground = async ({ assetPath, pollId }) => {
  try {
    await PollSettings.update({
      presentationBackground: assetPath || null
    }, {
      where: {
        pollId
      }
    });
  } catch (e) {
    throw new BallotError({
      message: e,
      id: 'ASSIGN_POLL_BACKGROUND',
      statusCode: 500
    });
  }
};
