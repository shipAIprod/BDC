import connection from '../../modules/DDBConnection';
import BallotError from '../../lib/errors/BallotError';

export const add = ({ planLimit, userId, accountName, email }) => {
  try {
    return connection.put({
      TableName: 'user-info',
      Item: {
        userId,
        accountName,
        planLimit,
        email,
        responseCount: 0,
        phoneNumber: 0,
        notification: {},
        timeZone: 'UTC',
      }
    }).promise();
  } catch (e) {
    throw new BallotError({ message: e, id: 'ADD_USER_INFO', status: 500 });
  }
};

export const setLastActiveTemplate = async (userId, templateName) => {
  try {
    return connection.update({
      TableName: 'user-info',
      Key: {
        userId: +userId,
      },
      UpdateExpression: 'SET lastActiveTemplate = :templateName',
      ExpressionAttributeValues: {
        ':templateName': templateName,
      },
      ReturnValues: 'ALL_NEW'
    }).promise();
  } catch (e) {
    throw new BallotError({ message: e, id: 'SET_LAST_ACTIVE_TEMPLATE', status: 500 });
  }
}