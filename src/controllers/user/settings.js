import Sequelize from 'sequelize';
import UserSettings from '../../models/user_settings';
import UserPlan from '../../controllers/user/plan';
import BallotError from '../../lib/errors/BallotError';

const updateActivatingDate = async (userId, planLength, strict = false) => {
  const daysToExpiry = (await UserPlan.getTimeToExpiry(userId)) / 60 / 60 / 24;
  if(!strict && planLength === 'month' && daysToExpiry > 30) return;
  return await UserSettings.update({
    activatingDate: (planLength === 'year') ? Sequelize.fn('DATE_ADD', (new Date()).toISOString().slice(0, 19).replace('T', ' '), Sequelize.literal('INTERVAL 11 MONTH')) : (new Date()).toISOString()
  }, {
    where: {
      userId
    }
  });
};

const extendActivatingDate = async ({ userId, lengthInMonths }) => {
  try {
    return await UserSettings.update({
      activatingDate: Sequelize.fn('DATE_ADD', (new Date()).toISOString().slice(0, 19).replace('T', ' '), Sequelize.literal(`INTERVAL ${lengthInMonths} MONTH`))
    }, {
      where: {
        userId
      }
    });
  } catch (e) {
    throw new BallotError({
      message: e,
      id: 'EXTEND_ACTIVATING_DATE',
      statusCode: 500
    });
  }
};

const resetDeactivatingDate = (userId) =>
  UserSettings.update({
    deactivatingDate: null
  }, {
    where: {
      userId
    }
  });

const getPollsPageLength = async (userId) =>
  (await UserSettings.findOne({
    where: {
      userId
    },
    raw: true
  })).pollsPageLength;

const updatePollsPageLength = async (userId, pollsPerPage = 10) =>
  await UserSettings.update({
    pollsPageLength: pollsPerPage
  }, {
    where: {
      userId
    }
  });

const enableTextReply = async (userId, enable = 0) =>
  await UserSettings.update({
    textReplyEnabled: enable
  }, {
    where: {
      userId
    }
  });

const updateMessagingServiceSid = (userId, serviceSid) =>
  UserSettings.update({
    messagingSid: serviceSid
  }, {
    where: {
      userId
    }
  });

const getUserSettingByServiceSid = (serviceSid) => UserSettings.findOne({ where: { messagingSid: serviceSid } });

export default {
  updateActivatingDate: updateActivatingDate,
  extendActivatingDate,
  resetDeactivatingDate,
  pollsPerPage: {
    get: getPollsPageLength,
    update: updatePollsPageLength
  },
  enableTextReply,
  updateMessagingServiceSid,
  getUserSettingByServiceSid
};
