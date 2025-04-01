import ddb from '../../modules/DDBConnection';
import BallotError from '../../lib/errors/BallotError';

export const add = ({ planLimit, planId, userId, accountName, email, planActivatingDate, planLengthName }) => {
  try {
    return ddb.put({
      TableName: 'user-info',
      Item: {
        userId,
        accountName,
        planLimit,
        planActivatingDate,
        planLengthName,
        planId,
        email,
        responseCount: 0,
        phoneNumber: 0,
        notification: {},
        timeZone: 'UTC'
      }
    }).promise();
  } catch (e) {
    throw new BallotError({ message: e, id: 'ADD_USER_INFO', status: 500 });
  }
};

export const setLastActiveTemplate = async ({ userId, pollId, templateName }) => {
  try {
    await ddb.update({
      TableName: 'user-info',
      Key: {
        userId: +userId
      },
      UpdateExpression: 'SET lastActiveTemplate = :templateName, lastWebPollId = :pollId',
      ExpressionAttributeValues: {
        ':templateName': templateName,
        ':pollId': pollId
      },
      ReturnValues: 'ALL_NEW'
    }).promise();
  } catch (e) {
    throw new BallotError({ message: e, id: 'SET_LAST_ACTIVE_TEMPLATE', status: 500 });
  }
};

export const getByAccountName = async (accountName) => {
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

export const get = async (userId) => {
  try {
    const {
      Item: userInfo
    } = await ddb.get({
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
        userId: +userId
      },
      UpdateExpression: 'set ',
      ExpressionAttributeValues: {},
      ReturnValues: 'ALL_NEW'
    };
    for (const key in props) {
      params.UpdateExpression += `${key} = :${key},`;
      params.ExpressionAttributeValues[`:${key}`] = props[key];
    }
    params.UpdateExpression = params.UpdateExpression.slice(0, -1);
    return await ddb.update(params).promise();
  } catch (e) {
    throw new BallotError({
      message: e,
      id: 'UPDATE_USER_INFO',
      statusCode: 500
    });
  }
};


export const updateEmail = async ({ userId, email }) => {
  try {
    return await ddb.update({
      TableName: 'user-info',
      Key: {
        userId: +userId
      },
      UpdateExpression: 'set email = :email',
      ExpressionAttributeValues: {
        ':email': email
      },
      ReturnValues: 'ALL_NEW'
    }).promise();
  } catch (err) {
    throw new BallotError({
      message: err,
      id: 'UPDATE_EMAIL',
      status: 500
    });
  }
};
