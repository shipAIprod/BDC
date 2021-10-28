import Sequelize from 'sequelize';
import UserSettings from '../../models/user_settings';
import BallotError from '../../lib/errors/BallotError';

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
  extendActivatingDate,
  resetDeactivatingDate,
  pollsPerPage: {
    get: getPollsPageLength,
    update: updatePollsPageLength
  },
  updateMessagingServiceSid,
  getUserSettingByServiceSid
};
