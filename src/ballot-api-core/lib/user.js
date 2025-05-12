const docClient = require('./ddb');
const BallotError = require('./BallotError');

/**
 * @typedef {Object} User
 * @property {String} accountName
 * @property {Number} anonymityEnabled
 * @property {Number} audienceQa
 * @property {Number} chat
 * @property {String} email
 * @property {Number} feedbackModerationEnabled
 * @property {Number} feedbackUpvotingEnabled
 * @property {String} lastActiveTemplate
 * @property {Number} lastWebPollId
 * @property {Object} notification
 * @property {Number} phoneNumber
 * @property {Number} planId
 * @property {Number} planLimit
 * @property {Number} profanityFilterEnabled
 * @property {Boolean} gamify
 * @property {Array} gamingAuthMethods
 * @property {String} gamingScoringAlgorithm
 * @property {Array} gamingPollGroups
 * @property {String} gamingLogoUrl
 * @property {String} gamingAdEmbed
 * @property {Number} responseCount
 * @property {String} timeZone
 * @property {Number} userId
 */

/**
 * @typedef {Object} AuthenticationUser
 * @property {String} accountName
 * @property {String} birthday
 * @property {String} email
 * @property {String} externalToken
 * @property {Object} extras
 * @property {Number} phoneNumber
 * @property {Number} zipCode
 * @property {String} name
 * @property {String} password
 * @property {Number} tokenExpireDate
 * @property {String} userId
 */

const ENTERPRISE_PLAN_ID = 12;

/**
 * Get user by ID
 * @param {Number} userId
 * @returns {Promise<User>}
 */
exports.getById = async (userId) => {
  try {
    const {
      Item: userInfo
    } = await docClient.get({
      TableName: 'user-info',
      Key: {
        'userId': +userId
      }
    }).promise();
    return userInfo || {};
  } catch (e) {
    throw new BallotError({
      message: e,
      id: 'GET_USER_BY_ID',
      statusCode: 500
    });
  }
};

/**
 * Is user enterprise
 * @param {Number} userId
 * @returns {Promise<Boolean>}
 */
exports.isEnterprise = async (userId) => {
  const user = await this.getById(userId);

  return ((user || {}).planId || -1) === ENTERPRISE_PLAN_ID;
};

exports.getByPhoneNumber = async (phoneNumber) => {
  try {
    const userInfo =  await docClient.query({
      TableName: 'user-info',
      KeyConditionExpression: 'phoneNumber = :phoneNumber',
      IndexName: 'user-phone-number',
      ExpressionAttributeValues: {
        ':phoneNumber': +phoneNumber
      }
    }).promise();
    return (userInfo || {}).Items[0];
  } catch (e) {
    throw new BallotError({
      message: e,
      id: 'GET_USER_BY_PHONE_NUMBER',
      statusCode: 500
    });
  }
};

exports.getByServiceSid = async (serviceSid) => {
  try {
    const {
      Items: [userInfo]
    } =  await docClient.query({
      TableName: 'user-info',
      KeyConditionExpression: 'serviceSid = :serviceSid',
      IndexName: 'user-sid-index',
      ExpressionAttributeValues: {
        ':serviceSid': serviceSid
      }
    }).promise();
    return userInfo;
  } catch (e) {
    throw new BallotError({
      message: e,
      id: 'GET_USER_BY_SERVICE_SID',
      statusCode: 500
    });
  }
};

exports.getByAccountName = async (accountName) => {
  try {
    const user = await docClient.query({
      TableName: 'user-info',
      KeyConditionExpression: 'accountName = :accountName',
      IndexName: 'user-account-name',
      ExpressionAttributeValues: {
        ':accountName': accountName
      }
    }).promise();
    return ((user || {}).Items || [null])[0];
  } catch (e) {
    throw new BallotError({
      message: e,
      id: 'GET_USER_BY_ACCOUNT_NAME',
      statusCode: 400
    });
  }
};

exports.isFreeAccount = (user) => {
  try {
    return [8, 1].includes((user || {}).planId);
  } catch (e) {
    throw new BallotError({
      message: e,
      id: 'IS_FREE_ACCOUNT',
      statusCode: 400
    });
  }
};
