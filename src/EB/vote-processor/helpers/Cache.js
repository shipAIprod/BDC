const Redis = require('redis');
const moment = require('moment-timezone');
const { get } = require('lodash');

const { redis: { host, port } } = require('../config');

/**
 * @typedef {Object} PollInfo
 * @property {Number} generalLimit
 * @property {String} generalLimitPeriod
 * @property {Number} pollId
 */

/**
 * @typedef {Object} UserInfo
 * @property {String} timeZone
 */

/**
 * @param {Object} voteInfo
 * @param {String} voteInfo.source
 * @param {String} voteInfo.voterId
 * @param {PollInfo} voteInfo.pollInfo
 * @param {UserInfo} voteInfo.userInfo
 * @returns {Promise<void>}
 */
const canVoteOnPoll = async (voteInfo) => {
  const {
    source,
    voterId,
  } = voteInfo;

  if (
    ['FB', 'TW'].includes(source)
    || !voteInfo.pollInfo
    || voteInfo.pollInfo.generalLimit === -1
  ) return;

  const {
    pollInfo: {
      pollId,
      generalLimit
    }
  } = voteInfo;

  const generalLimitPeriod = get(voteInfo, 'pollInfo.generalLimitPeriod', 'year');
  const timeZone = get(voteInfo, 'userInfo.timeZone', 'UTC');
  const remainingVotingPeriod = moment()
    .tz(timeZone)
    .endOf(generalLimitPeriod)
    .diff(moment().tz(timeZone), 'seconds');

  const cacheKey = `${voterId}|${pollId}|votes`;

  const cache = Redis.createClient({ host, port });
  try {
    await cache.connect();
  } catch (err) {
    console.log('Connection to redis was failed', err);
  }

  const votes = await cache.get(cacheKey);
  if (votes >= generalLimit) return;

  await cache.incr(cacheKey);
  await cache.expire(cacheKey, remainingVotingPeriod);
  await cache.sadd(`${pollId}|voters`, cacheKey);
  await cache.expire(`${pollId}|voters`, remainingVotingPeriod);

  await cache.disconnect();
  console.log('Redis client disconnected');
};

module.exports = {
  canVoteOnPoll
};
