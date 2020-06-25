import Group from '../../models/group';
import Plan from '../../models/plan';
import Poll from '../../models/poll';
import PlanTier from '../../models/plan_tier';
import UserSettings from '../../models/user_settings';
import User from '../../api/users/user.model';
import BallotError from '../../lib/errors/BallotError';

export const getOne = async (userId) => {
  try {
    return await User.findOne({
      where: {
        userId
      },
      include: [{
        model: Plan,
        include: [PlanTier]
      }, Group]
    });
  } catch(e) {
    throw new BallotError({ message: e, id: 'USER_GET_ONE', status: 500 });
  }
};

export const setUserLogo = async (logo, userId) => {
  try {
    return await User.update({
      logo,
    }, {
      where: {
        userId,
      },
    });
  } catch (e) {
    throw new BallotError({ message: e, id: 'USER_SET_LOGO', status: 500 });
  }
};

export const findAll = async () => {
  try {
    return await User.findAll();
  } catch (e) {
    throw new BallotError({ message: e, id: 'USER_FIND_ALL', status: 500 });
  }
};

export const getByCustomerId = async (stripeCustomerId) => {
  try {
    return await User.findOne({
      include: [{
        model: UserSettings,
        where: {
          stripeCustomerId
        }
      }]
    });
  } catch (e) {
    throw new BallotError({ message: e, id: 'USER_GET_BY_CUSTOMER_ID', status: 500 });
  }
};

export const getBasicUserInfoByPollId = async (pollId) => {
  try {
    return User.findOne({
      include: [{
        model: Poll,
        where: {
          id: pollId
        },
      }],
      attributes: ['accountName', 'eventCode', 'phoneNumber', 'countryCode', 'logo', 'formattedPhoneNumber', 'userId'],
    });
  } catch(e) {
    throw new BallotError({ message: e, id: 'USER_GET_BASIC_INFO_BY_POLL_ID_NOT_FOUND', statusCode: 500 });
  }
};

export const getBasicUserInfoByUserId = async (userId) => {
  try {
    return await User.findOne({
      where: {
        userId,
      },
      attributes: ['accountName', 'eventCode', 'phoneNumber', 'countryCode', 'logo', 'formattedPhoneNumber'],
    });
  } catch(e) {
    throw new BallotError({ message: e, id: 'USER_GET_BASIC_INFO_BY_USER_ID_NOT_FOUND', statusCode: 500 });
  }
};

//TODO: DEPRECATE NON-TYPED RETURN FUNCTION
export const getUserTwilioData = async (userId) => {
  try {
    const user = await User.findOne({
      where: {
        userId
      },
      include: [UserSettings]
    });
    const { email, phoneNumber, countryCode, user_setting: { phoneSID, messagingSid } } = user;
    return { email, phoneNumber, countryCode, phoneSID, messagingSid };
  } catch(e) {
    throw new BallotError({ message: e, id: 'USER_GET_USER_TWILIO_DATA', statusCode: 500 });
  }
};