const Redis = require('redis');
const moment = require('moment-timezone');
const { get } = require('lodash');
const { promisify } = require('util');

const host = process.env.CACHE_URL;
const port = process.env.CACHE_PORT;

const cache = Redis.createClient({
  host,
  port,
});

cache.on('connect', () => console.log('Redis connected'));

cache.on('error', (err) => console.log('Redis error:', err));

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

const getAsync = promisify(cache.get).bind(cache);

function withTimeout(promise, ms) {
  return Promise.race([
    promise,
    new Promise((_, reject) => setTimeout(() => reject(new Error('Redis timeout')), ms)),
  ]);
}

/**
 * @param {Object} voteInfo
 * @param {String} voteInfo.source
 * @param {String} voteInfo.voterId
 * @param {PollInfo} voteInfo.pollInfo
 * @param {UserInfo} voteInfo.userInfo
 * @returns {Promise<boolean>}
 */
const canVoteOnPoll = async (voteInfo) => {
  const { source, voterId } = voteInfo;

  if (['FB', 'TW'].includes(source) || !voteInfo.pollInfo || voteInfo.pollInfo.generalLimit === -1)
    return true;

  const {
    pollInfo: { pollId, generalLimit },
  } = voteInfo;

  const allowedPeriods = ['year', 'month', 'week', 'day', 'hour', 'minute', 'second'];
  const generalLimitPeriod = get(voteInfo, 'pollInfo.generalLimitPeriod', 'year');

  // Validate period
  const period = allowedPeriods.includes(generalLimitPeriod) ? generalLimitPeriod : 'year';

  // Use 'UTC' if timeZone is null, undefined, or falsy
  const timeZone = get(voteInfo, 'userInfo.timeZone') || 'UTC';
  const remainingVotingPeriod = moment()
    .tz(timeZone)
    .endOf(period)
    .diff(moment().tz(timeZone), 'seconds');

  const cacheKey = `${voterId}|${pollId}|votes`;
  try {
    cache.get('test', (err, result) => {
      console.log('Test get:', err, result);
    });
    const votesRaw = await withTimeout(getAsync(cacheKey), 2000);
    console.log('🚀 ~ canVoteOnPoll ~ votesRaw:', votesRaw);
    const votes = parseInt(votesRaw, 10) || 0;
    if (votes >= generalLimit) return false;
  } catch (error) {
    console.log('🚀 ~ canVoteOnPoll ~ error:', error);
  }

  // await cache.incr(cacheKey);
  // await cache.expire(cacheKey, remainingVotingPeriod);
  // await cache.sadd(`${pollId}|voters`, cacheKey);
  // await cache.expire(`${pollId}|voters`, remainingVotingPeriod);

  return true;
};

module.exports = {
  canVoteOnPoll,
};
