const uuid = require('uuid');
const ddb = require('./ddb');
const { sha256 } = require('../utils/hash');
const BallotError = require('./BallotError');
const utils = require('../utils');

exports.getUserTokenById = async (userTokenId) => {
  try {
    const { Items: [userToken] } = await ddb.query({
      TableName: 'user-token',
      IndexName: 'user-token-index',
      KeyConditionExpression: '#userTokenId = :userTokenId',
      ExpressionAttributeNames: {
        '#userTokenId': 'userTokenId'
      },
      ExpressionAttributeValues: {
        ':userTokenId': userTokenId
      },
    }).promise();
    return userToken;
  } catch (e) {
    throw new BallotError({
      message: e,
      id: 'GET_USER_TOKEN_BY_ID',
      statusCode: 400
    });
  }
};

exports.getUserToken = async (token) => {
  try {
    const { Items: [userToken] } = await ddb.query({
      TableName: 'user-token',
      IndexName: 'token-index',
      KeyConditionExpression: '#token = :token',
      ExpressionAttributeNames: {
        '#token': 'token'
      },
      ExpressionAttributeValues: {
        ':token': token
      },
    }).promise();
    return userToken;
  } catch (e) {
    throw new BallotError({
      message: e,
      id: 'GET_USER_TOKEN',
      statusCode: 400
    });
  }
};

exports.getTokenByUser = async (userId) => {
  try {
    const { Items: [userToken] } = await ddb.query({
      TableName: 'user-token',
      KeyConditionExpression: '#userId = :userId',
      ExpressionAttributeNames: {
        '#userId': 'userId'
      },
      ExpressionAttributeValues: {
        ':userId': userId
      },
    }).promise();
    return userToken;
  } catch (e) {
    throw new BallotError({
      message: e,
      id: 'GET_USER_TOKEN',
      statusCode: 400
    });
  }
};

exports.generateUserToken = async (userId, { producerMode } ) => {
  try {
    const token = sha256(`${userId}${new Date().getTime()}`);
    const userTokenId = uuid.v4();
    await ddb.put({
      TableName: 'user-token',
      Item: {
        userTokenId,
        token,
        userId,
        createdAt: (new Date()).toUTCString(),
        expiresAt: utils.daysFromNow(14),
        producerMode
      }
    }).promise();
    return { token, userTokenId };
  } catch (e) {
    throw new BallotError({
      message: e,
      id: 'GENERATE_USER_TOKEN',
      statusCode: 400
    });
  }
};

exports.deleteUserToken = async (userId, token) => {
  try {
    return await ddb.delete({
      TableName: 'user-token',
      Key: {
        userId,
        token
      }
    }).promise();
  } catch (e) {
    throw new BallotError({
      message: e,
      id: 'DELETE_USER_TOKEN',
      statusCode: 500
    });
  }
};
