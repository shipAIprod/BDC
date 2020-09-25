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

export const get = async (userId) => {
  try {
    const {
      Item: userInfo
    } = await connection.get({
      TableName: 'user-info',
      Key: {
        'userId': +userId
      }
    }).promise();
    return userInfo || {};
  } catch (e) {
    throw new BallotError({ message: e, id: 'ADD_USER_INFO', status: 500 });
  }
};

export const update = async ({ userId, ...props }) => {
  try {
    const params = {
      TableName: 'user-info',
      Key: {
        userId: +userId,
      },
      UpdateExpression: 'set ',
      ExpressionAttributeValues: {},
      ReturnValues: 'ALL_NEW',
    };
    for (const key in props) {
      params.UpdateExpression += `${key} = :${key},`;
      params.ExpressionAttributeValues[`:${key}`] = props[key];
    }
    params.UpdateExpression = params.UpdateExpression.slice(0, -1);
    return await connection.update(params).promise();
  } catch (e) {
    throw new BallotError({
      message: e,
      id: 'UPDATE_USER_INFO',
      statusCode: 500
    });
  }
};