import { Op } from 'sequelize';
import { get } from 'lodash';

import Group from '../../models/group';
import Plan from '../../models/plan';
import PollQuestion from '../../models/poll_question';
import PollOption from '../../models/poll_option';
import Poll from '../../models/poll';
import PlanTier from '../../models/plan_tier';
import Stream from '../../models/stream';
import EndpointSetting from '../../models/endpoint_setting';
import UserSettings from '../../models/user_settings';
import User from '../../models/user';
import BallotError from '../errors/BallotError';
import * as UserHelper from '../../helpers/user';
import * as groupLib from '../group';
import * as planLib from '../plans';
import { getRequest } from '../utils';
import PlanMediumConfig from '../../models/plan_medium_config';

export const getOne = async (userId) => {
  try {
    return await User.findOne({
      where: {
        userId
      },
      include: [
        {
          model: Plan,
          include: [PlanTier, PlanMediumConfig]
        },
        Group,
        EndpointSetting,
        UserSettings
      ]
    });
  } catch (e) {
    throw new BallotError({ message: e, id: 'USER_GET_ONE', status: 500 });
  }
};

export const getByEmail = async (email) => {
  try {
    return await User.findOne({
      where: {
        email
      },
      include: [
        Group,
        EndpointSetting,
        UserSettings
      ],
      raw: true,
      nest: true
    });
  } catch (e) {
    throw new BallotError({ message: e, id: 'USER_GET_ONE_BY_EMAIL', status: 500 });
  }
};

export const haveUserByEmail = async (email) => {
  try {
    return await User.count({
      where: {
        email: {
          [Op.like]: email
        }
      }
    });
  } catch (e) {
    throw new BallotError({ message: e, id: 'HAVE_USER_BY_EMAIL', status: 500 });
  }
};

export const setUserLogo = async (logo, userId) => {
  try {
    return await User.update({
      logo: logo || null,
    }, {
      where: {
        userId
      },
    });
  } catch (e) {
    throw new BallotError({ message: e, id: 'USER_SET_LOGO', status: 500 });
  }
};

export const getSource = async (userId) => {
  try {
    const {
      source
    } = await User.findOne({
      where: {
        userId
      },
      raw: true
    });
    return source;
  } catch (e) {
    throw new BallotError({ message: e, id: 'USER_ASSIGN_SOURCE', statusCode: 500 });
  }
};

export const assignSource = async ({ userId, campaign, role }) => {
  try {
    return await User.update({
      source: `${campaign ? `${campaign}.` : ''}${role}`
    }, {
      where: {
        userId
      }
    });
  } catch (e) {
    throw new BallotError({ message: e, id: 'USER_ASSIGN_SOURCE', statusCode: 500 });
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

export const getByStripeSubscriptionId = async (stripeSubscriptionId) => {
  try {
    return await User.findOne({
      include: [{
        model: UserSettings,
        where: {
          stripeSubscriptionId
        }
      }]
    });
  } catch (e) {
    throw new BallotError({ message: e, id: 'USER_GET_BY_SUBSCRIPTION_ID', status: 500 });
  }
};

export const getBasicInfoByPollId = async (pollId) => {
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
  } catch (e) {
    throw new BallotError({ message: e, id: 'USER_GET_BASIC_INFO_BY_POLL_ID_NOT_FOUND', statusCode: 500 });
  }
};

export const getBasicInfoByUserId = async (userId) => {
  try {
    return await User.findOne({
      where: {
        userId,
      },
      attributes: ['accountName', 'eventCode', 'phoneNumber', 'countryCode', 'logo', 'formattedPhoneNumber'],
      include: [UserSettings]
    });
  } catch (e) {
    throw new BallotError({ message: e, id: 'USER_GET_BASIC_INFO_BY_USER_ID_NOT_FOUND', statusCode: 500 });
  }
};

//TODO: DEPRECATE NON-TYPED RETURN FUNCTION
export const getTwilioData = async (userId) => {
  try {
    const user = await User.findOne({
      where: {
        userId
      },
      include: [UserSettings]
    });
    const { email, phoneNumber, countryCode, user_setting: { phoneSID, messagingSid } } = user;
    return { email, phoneNumber, countryCode, phoneSID, messagingSid };
  } catch (e) {
    throw new BallotError({ message: e, id: 'USER_GET_USER_TWILIO_DATA', statusCode: 500 });
  }
};

//TODO: delete this method and use userInfo (promise supported) instead
export const userInfoDeprecated = (userId, cb) => {
  User.findOne({
    where: {
      id: userId,
    },
    include: [
      {
        model: Plan,
        include: [PlanTier],
      },
      Group,
      EndpointSetting,
      UserSettings,
    ],
  })
    .then((user) => {
      if (user) {
        UserHelper.censorUserData(user.dataValues, true);
        user = user.toJSON();
      }
      cb(null, user);
    })
    .catch(cb);
};

//TODO: REPLACE CALLBACK PATTERN
export const getUserByAccountName = (accountName, cb) => {
  User.findOne({ where: { accountName } })
    .then((user) => {
      if (user) {
        user = user.dataValues;
      }
      cb(null, user);
    })
    .catch((error) => cb(error));
};

// #todo replace all getUserByAccountName with getUserByAccountNameAsync and rename this one
export const getUserByAccountNameAsync = async (accountName) => {
  try {
    return await User.findOne({
      where: {
        accountName
      },
      include: [
        Stream,
        { model: EndpointSetting },
        { model: UserSettings }
      ]
    });
  } catch (e) {
    throw new BallotError({
      message: e,
      id: 'GET_USER_BY_ACCOUNT_NAME',
      statusCode: 404
    });
  }
};

//TODO: CONSOLIDATE WITH getBasicInfoByPollId
export const getUserByPollId = (pollId, cb) =>
  Poll.findOne({
    where: {
      id: pollId
    },
  })
  .then((poll) => userInfoDeprecated(poll.userId, cb))
  .catch((err) => {
    cb(err);
  });

export const getUserToken = async (token) => {
  try {
    const url = `${process.env.AWS_API_GW_CTRL_API_URL}/api/token/${token}`;
    return await getRequest(url);
  } catch (e) {
    throw new BallotError({ message: e, id: 'GET_USER_TOKEN', statusCode: e.statusCode });
  }
};

export const isFreeAccount = (user) => user.plan && planLib.isFree(user.plan);

export const isAdmin = (user) => user.groups && user.groups.some(({ name }) => groupLib.isAdmin(name));

export const isPasswordRequired = (user) => (!user.password || user.password.length === 0);

export const isWebOnly = (user) =>
  (user.plan || {}).plan_medium_config && planLib.isWebOnly(user.plan.plan_medium_config);

export const isOnExpiration = (user) => {
  console.log("isOnExpiration user: ", user);
  if (!get(user, 'user_setting.deactivatingDate')) return false;

  console.log("isOnExpiration: ", user.user_setting.deactivatingDate);

  const deactivatingDate = new Date(user.user_setting.deactivatingDate);
  const deletionDate =  new Date(deactivatingDate.getTime() + 30 * 24 * 60 * 60 * 1000);
  const currentDate = new Date();
  const isOnExpiration = (currentDate > deactivatingDate);
  console.log("isOnExpiration result: ", isOnExpiration);
  return isOnExpiration;
  // TODO: as we are not deleting accounts for now, there is no need to check deletionDate
  // return (currentDate > deactivatingDate && currentDate <= deletionDate)
};

export const isAppSumoUser = (user) => {
  const hasAppsumoCampaign = user.source && user.source.includes('appsumo');
  console.log("isAppSumoUser hasAppsumoCampaign: ", hasAppsumoCampaign);
  return hasAppsumoCampaign;
};

export const toJSON = (user) => {
  user.endpoint_settings = user.endpoint_settings || [{ canGamify: false, gamify: false }];
  const copy = {
    ...user,
    isFreeAccount: isFreeAccount(user),
    isChatExpired: planLib.isChatExpired(user),
    isAdmin: isAdmin(user),
    isWebOnly: isWebOnly(user),
    canGamify: +user.endpoint_settings[0].canGamify === 1,
    gamify: +user.endpoint_settings[0].canGamify === 1 &&
            +user.endpoint_settings[0].gamify === 1,
    isOnExpiration: isOnExpiration(user),
    isAppSumoUser: isAppSumoUser(user)
  };
  delete copy.password;
  delete copy.salt;
  delete copy.plan;
  delete copy.groups;
  delete copy.endpoint_settings;
  // delete copy.user_setting;
  return copy;
};

export const updateAccountNameById = async (userId, accountName) => {
  try {
    return await User.update({
      accountName
    }, {
      where: {
        userId
      }
    });
  } catch (err) {
    throw new BallotError({ id: 'UPDATE_ACCOUNT_NAME_BY_ID', message: err });
  }
};

export const updatePlanId = async (userId, planId) => {
  try {
    return await User.update({
      planId
    }, {
      where: {
        userId
      }
    });
  } catch (err) {
    throw new BallotError({ id: 'UPDATE_PLAN_ID', message: err });
  }
};

export const findByEmailOrSocialId = async (email, socialId) => {
  try {
    return await User.findOne({
      where: {
        [Op.or]: [
          { email: email || null },
          { socialId }
        ],
      }
    });
  } catch (err) {
    throw new BallotError({
      id: 'FIND_BY_EMAIL_OR_SOCIAL_ID',
      message: err,
      statusCode: 500
    });
  }
};

export const findAll = async () => {
  try {
    return await User.findAll({
      order: [
        ['id', 'DESC']
      ],
      include: [
        { model: Poll, include: { model: PollQuestion, include: PollOption } }
      ],
      raw: true,
      nest: true
    });
  } catch (err) {
    throw new BallotError({ id: 'FIND_ALL_USERS', message: err });
  }
};

export const getByEventCode = async (eventCode) => {
  try {
    return await User.findOne({
      attributes: ['accountName', 'userId'],
      where: {
        eventCode
      },
      raw: true
    });
  } catch (err) {
    throw new BallotError({ id: 'GET_BY_EVENT_CODE', message: err });
  }
};
