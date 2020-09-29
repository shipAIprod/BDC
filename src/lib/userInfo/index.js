import ddb from '../../modules/DDBConnection';
import BallotError from '../../lib/errors/BallotError';

export const add = ({ planLimit, userId, accountName, email }) => {
  try {
    return ddb.put({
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

export const setLastActiveTemplate = async ({ userId, templateName }) => {
  try {
    await ddb.update({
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

exports.getByAccountName = async (accountName) => {
  try {
    const { Items: [user] } = await ddb.query({
      TableName: 'user-info',
      KeyConditionExpression: 'accountName = :accountName',
      IndexName: 'user-account-name',
      ExpressionAttributeValues: {
        ':accountName': accountName
      }
    }).promise();
    return user || null;
  } catch (e) {
    throw new BallotError({
      message: e,
      id: 'GET_USER_BY_ACCOUNT_NAME',
      statusCode: 400
    });
  }
};