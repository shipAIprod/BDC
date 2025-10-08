const { isNaN } = require('lodash');
const Sentry = require('@sentry/node');
const database = require('../lib/database');
const { default: User } = require('../../../models/user');

const responses = {};

const track = (inputData) => {
  if (['FB', 'TW'].includes(inputData.source) || !inputData.userInfo) return;

  const userId = +inputData.userInfo.userId;
  if (isNaN(userId)) return;
  if (!responses[userId]) {
    responses[userId] = 0;
  }
  responses[userId]++;
};

const saveResponses = async () => {
  for (let userId in responses) {
    try {
      await updateResponseCount(userId, responses[userId]);
      delete responses[userId];
    } catch (err) {
      console.log('Response tick error:', err);
      Sentry.captureException(err);
    }
  }
};

const updateResponseCount = async (userId, count) => {
  return await database.transaction(async (t) => {
    await User.increment('responseCount', {
      by: count,
      where: { id: userId },
      transaction: t,
    });

    const updatedUser = await User.findByPk(userId, {
      transaction: t,
      raw: true,
    });

    return updatedUser;
  });
};

module.exports = {
  onTick: saveResponses,
  injest: track,
};
