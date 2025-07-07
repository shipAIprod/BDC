import { isNaN } from 'lodash';
import * as Sentry from '@sentry/node';
import database from '../lib/database';
import User from '../models/user';

const responses = {};

const track = async (inputData) => {
  if (['FB', 'TW'].includes(inputData.source) || !inputData.userInfo) return;

  const userId = +inputData.userInfo.userId;
  if (isNaN(userId)) return;
  if (!responses[userId]) {
    responses[userId] = 0;
  }
  responses[userId]++;
  await saveResponses();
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

export default {
  onTick: saveResponses,
  injest: track,
};
