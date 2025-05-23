import BallotError from './BallotError';
import User from '../../models/user';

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
export const getUserById = async (userId) => {
  try {
    const userInfo = await User.findByPk(+userId);
    return userInfo ? userInfo.get({ plain: true }) : {};
  } catch (e) {
    throw new BallotError({
      message: e,
      id: 'GET_USER_BY_ID',
      statusCode: 500,
    });
  }
};

/**
 * Is user enterprise
 * @param {Number} userId
 * @returns {Promise<Boolean>}
 */
export const isEnterprise = async (userId) => {
  const user = await getUserById(userId);
  return ((user || {}).planId || -1) === ENTERPRISE_PLAN_ID;
};

export const getByPhoneNumber = async (phoneNumber) => {
  try {
    const userInfo = await User.findOne({
      where: { phoneNumber: +phoneNumber },
    });
    return userInfo ? userInfo.get({ plain: true }) : null;
  } catch (e) {
    throw new BallotError({
      message: e,
      id: 'GET_USER_BY_PHONE_NUMBER',
      statusCode: 500,
    });
  }
};

export const getByServiceSid = async (serviceSid) => {
  try {
    const userInfo = await User.findOne({
      where: { serviceSid },
    });
    return userInfo ? userInfo.get({ plain: true }) : null;
  } catch (e) {
    throw new BallotError({
      message: e,
      id: 'GET_USER_BY_SERVICE_SID',
      statusCode: 500,
    });
  }
};

export const getByAccountName = async (accountName) => {
  try {
    const user = await User.findOne({
      where: { accountName },
    });
    return user ? user.get({ plain: true }) : null;
  } catch (e) {
    throw new BallotError({
      message: e,
      id: 'GET_USER_BY_ACCOUNT_NAME',
      statusCode: 400,
    });
  }
};

export const isFreeAccount = (user) => {
  try {
    return [8, 1].includes((user || {}).planId);
  } catch (e) {
    throw new BallotError({
      message: e,
      id: 'IS_FREE_ACCOUNT',
      statusCode: 400,
    });
  }
};
