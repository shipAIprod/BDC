const ddb = require('./ddb');
const BallotError = require('./BallotError');

exports.getVoterByEmail = async (email) => {
  try {
    const user = await ddb.query({
      TableName: `serverless-authentication-users-${process.env.AWS_STAGE}`,
      IndexName: 'email',
      KeyConditionExpression: 'email = :email',
      ExpressionAttributeValues: {
        ':email': email
      },
    }).promise();
    return (user || {}).Items[0];
  } catch (e) {
    throw new BallotError({
      message: e,
      id: 'GET_VOTER_BY_EMAIL',
      statusCode: 400
    });
  }
};

exports.getVoterById = async (voterId) => {
  try {
    const user = await ddb.get({
      TableName: `serverless-authentication-users-${process.env.AWS_STAGE}`,
      Key: {
        userId: voterId
      }
    }).promise();
    return user.Item || {};
  } catch (e) {
    throw new BallotError({
      message: e,
      id: 'GET_VOTER_BY_ID',
      statusCode: 400
    });
  }
};

exports.getVotersByIds = async (voterIds) => {
  try {
    const {
      Items: voters
    } = await ddb.query({
      TableName: `serverless-authentication-users-${process.env.AWS_STAGE}`,
      KeyConditionExpression: 'voterId IN :voterIds',
      ExpressionAttributeValues: {
        ':voterIds': voterIds
      }
    }).promise();
    return voters || [];
  } catch (e) {
    throw new BallotError({
      message: e,
      id: 'GET_VOTERS_BY_ID',
      statusCode: 400
    });
  }
};

exports.saveLastLoginDate = async (userId) => {
  try {
    const now = Date.now();
    return await ddb.update({
      TableName: `serverless-authentication-users-${process.env.AWS_STAGE}`,
      Key: {
        userId
      },
      UpdateExpression: 'set lastLoginDate = :now',
      ExpressionAttributeValues: {
        ':now': now,
      },
      ReturnValues: 'UPDATED_NEW'
    }).promise();
  } catch (e) {
    throw new BallotError({
      message: e,
      id: 'SAVE_LOGIN_DATE',
      statusCode: 400
    });
  }
};

exports.updateOptIn = async (userId, value) => {
  try {
    const now = Date.now();
    return await ddb.update({
      TableName: `serverless-authentication-users-${process.env.AWS_STAGE}`,
      Key: {
        userId
      },
      UpdateExpression: 'set optIn = :value',
      ExpressionAttributeValues: {
        ':value': value,
      },
      ReturnValues: 'UPDATED_NEW'
    }).promise();
  } catch (e) {
    throw new BallotError({
      message: e,
      id: 'UPDATE_OPTIN',
      statusCode: 400
    });
  }
};

exports.createVoter = async (userInfo) => {
  try {
    await ddb.put({
      TableName: `serverless-authentication-users-${process.env.AWS_STAGE}`,
      Item: userInfo
    }).promise();
  } catch (e) {
    throw new BallotError({
      message: e,
      id: 'CREATE_VOTER',
      statusCode: 500
    });
  }
};

exports.findVoterByExternalToken = async (token) => {
  try {
    const user = await ddb.query({
      TableName: `serverless-authentication-users-${process.env.AWS_STAGE}`,
      IndexName: 'external-token-index',
      KeyConditionExpression: 'externalToken = :token',
      ExpressionAttributeValues: {
        ':token': token
      },
    }).promise();
    return (user || {}).Items[0];
  } catch (e) {
    throw new BallotError({
      message: e,
      id: 'FIND_USER_BY_EXTERNAL_TOKEN',
      statusCode: 404
    });
  }
};

exports.checkDuplicateNames = async (name) => {
  try {
    const { Items: data } = await ddb.scan({
      TableName: `serverless-authentication-users-${process.env.AWS_STAGE}`,
      FilterExpression: 'begins_with(#name, :name)',
      ExpressionAttributeNames: { '#name': 'name' },
      ExpressionAttributeValues: { ':name' : name }
    }).promise();
    return data;
  } catch (e) {
    throw new BallotError({
      message: e,
      id: 'CHECK_DUPLICATE_NAMES',
      statusCode: 404
    });
  }
};

/**
 * Get authentication users by list of userIds
 * @param {String[]} userIds
 * @returns {Promise<AuthenticationUser[]>}
 */
exports.getVotersByAccountName = async (accountName) => {
  try {
    const params = {
      TableName: `serverless-authentication-users-${process.env.AWS_STAGE}`,
      IndexName: 'account-name-index',
      KeyConditionExpression: 'accountName = :accountName',
      ProjectionExpression: 'userId, #name, #email, picture, provider, lastLoginDate, birthday, extras, optIn',
      ExpressionAttributeNames: {
        '#name': 'name',
        '#email': 'email'
      },
      ExpressionAttributeValues: {
        ':accountName': accountName
      }
    };

    const result = [];
    do {
      const {
        Items,
        LastEvaluatedKey
      } = await ddb.query(params).promise();
      result.push(...Items);
      params.ExclusiveStartKey = LastEvaluatedKey;
    } while (params.ExclusiveStartKey);
    return result;
  } catch (e) {
    throw new BallotError({
      message: e,
      id: 'GET_VOTERS_BY_ACCOUNTNAME',
      statusCode: 500
    });
  }
};
