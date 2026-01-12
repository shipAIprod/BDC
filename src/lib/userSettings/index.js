import Sequelize from 'sequelize';

import BallotError from '../errors/BallotError';
import UserSettings from '../../models/user_settings';
import User from '../../models/user';
import UserPlan from '../../controllers/user/plan';

export const updateByUserId = async ({ userId, data }) => {
  try {
    return await UserSettings.update(data, {
      where: {
        userId
      }
    });
  } catch (e) {
    throw new BallotError({
      message: e,
      id: 'USER_SETTINGS_UPDATE_BY_ID',
      statusCode: 500
    });
  }
};

export const create = async (userId) => {
  try {
    return await UserSettings.create({ userId });
  } catch (err) {
    throw new BallotError({
      id: 'CREATE_USER_SETTINGS',
      message: err,
      statusCode: 500
    });
  }
};

export const updateActivatingDate = async (userId, planLength, strict = false) => {
  try {
    const daysToExpiry = (await UserPlan.getTimeToExpiry(userId)) / 60 / 60 / 24;
    if (!strict && planLength === 'month' && daysToExpiry > 30) return;
    console.log('new Date().toISOString()', (new Date()).toISOString());
    console.log('planLength === year', planLength === 'year');
    return await UserSettings.update({
      activatingDate: (planLength === 'year')
        ? Sequelize.fn('DATE_ADD',
            (new Date()).toISOString().slice(0, 19).replace('T', ' '),
            Sequelize.literal('INTERVAL 11 MONTH'))
        : (new Date()).toISOString()
    }, {
      where: {
        userId
      }
    });
  } catch (err) {
    throw new BallotError({ id: 'UPDATE_ACTIVATING_DATE', message: err });
  }
};

export const resetDeactivatingDate = async (userId) => {
 try {
  return await UserSettings.update({
    deactivatingDate: null
  }, {
    where: {
      userId
    }
  });
 } catch (err) {
   throw new BallotError({
     id: 'RESET_DEACTIVATING_DATE',
     message: err,
     statusCode: 500
   });
 }
};


export const insertUserSettings = async (userId) => {
  try {
    return await UserSettings.create({ userId });
  } catch (err) {
    throw new BallotError({
      id: 'INSERT_USER_SETTINGS',
      message: err,
      statusCode: 500
    });
  }
};

export const removeFakeSubscription = async (userId) => {
  try {
    return await UserSettings.update({
      stripeSubscriptionId: null
    }, {
      where: {
        userId,
        stripeSubscriptionId: 'exm_test'
      }
    });
  } catch (err) {
    throw new BallotError({
      id: 'REMOVE_FAKE_SUBSCRIPTION',
      message: err,
      statusCode: 500
    });
  }
};

export const addFakeSubscription = async (userId) => {
  try {
    await UserSettings.update({
      stripeSubscriptionId: 'exm_test'
    }, {
      where: {
        userId,
        stripeSubscriptionId: null
      }
    });

    // Also set isPaidUser flag to true when adding fake subscription
    await User.update({
      isPaidUser: true
    }, {
      where: {
        userId
      }
    });
  } catch (err) {
    throw new BallotError({
      id: 'ADD_FAKE_SUBSCRIPTION',
      message: err,
      statusCode: 500
    });
  }
};

export const findBySubscriptionId = async (subscriptionId) => {
  try {
    return await UserSettings.findOne({
      where: {
        stripeSubscriptionId: subscriptionId
      }
    });
  } catch (err) {
    throw new BallotError({
      id: 'FIND_BY_SUBSCRIPTION_ID',
      message: err,
      statusCode: 500
    });
  }
};

export const setActivatingDate = async (newActivateDate, userId) => {
  try {
    const activatingDate = new Date(newActivateDate);
    return await UserSettings.update({
      activatingDate: activatingDate.toISOString(),
    }, {
      where: {
        userId
      },
    });
  } catch (err) {
    throw new BallotError({
      id: 'UPDATE_ACTIVATING_DATE',
      message: err,
      statusCode: 500
    });
  }
};

export const enableTextReply = async (userId, enable = 0) => {
  try {
    return await UserSettings.update({
      textReplyEnabled: enable
    }, {
      where: {
        userId
      }
    });
  } catch (err) {
    throw new BallotError({
      id: 'ENABLE_TEXT_REPLY',
      message: err,
      statusCode: 500
    });
  }
};

export const findByUserId = async (userId) =>
  UserSettings.findOne({
    where: { userId },
    raw: true
  });
