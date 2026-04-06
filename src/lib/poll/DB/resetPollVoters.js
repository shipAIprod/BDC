const Redis = require('redis');
import { Op } from 'sequelize';
import PollVoter from '../../../models/poll_voter';
import Feedback from '../../../models/feedback';
const cache = Redis.createClient({
  host: process.env.CACHE_URL || '127.0.0.1',
  port: process.env.CACHE_PORT || 6379,
});

cache.on('connect', () => {
  if (process.env.LOG_VERBOSE === '1' || process.env.LOG_VERBOSE === 'true') {
    console.log('Redis connected on poll voters');
  }
});

cache.on('error', (err) => console.log('Redis error on poll voters:', err));

/**
 * Reset votes of voters from Redis
 * @param pollId
 * @param callback
 */
export default (pollId) => {
  return new Promise((resolve, reject) => {
    cache.smembers(pollId + '|voters', (err, replies) => {
      err && reject(err);
      replies.push(pollId + '|voters');
      cache.del(replies, (err) => (err ? reject(err) : resolve(null)));
    });
  });
};

const getFeedbackVotes = async (pollId) => {
  const items = await Feedback.findAll({
    where: {
      pollId: +pollId,
      receivedTimeStamp: {
        [Op.ne]: null,
      },
    },
    raw: true,
  });

  return items;
};

/**
 * Delete poll voters
 * @param {number} pollId
 */
export const deletePollVoters = async (pollId) => {
  return await PollVoter.destroy({
    where: {
      pollId: +pollId,
      source: {
        [Op.in]: ['SMS', 'WEB'],
      },
    },
  });
};

export const deleteFeedbackVoters = async (pollId) => {
  return await Feedback.destroy({
    where: {
      pollId: +pollId,
      receivedTimeStamp: {
        [Op.ne]: null,
      },
    },
  });
};
