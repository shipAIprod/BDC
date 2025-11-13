const Redis = require('redis');
const moment = require('moment-timezone');
const { get } = require('lodash');

const { redis: { host, port } } = require('../config');
const cache = Redis.createClient({
  socket: {
    host,
    port
  }
});

(async () => {
  await cache.connect();
})();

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

/**
 * @param {Object} voteInfo
 * @param {String} voteInfo.source
 * @param {String} voteInfo.voterId
 * @param {PollInfo} voteInfo.pollInfo
 * @param {UserInfo} voteInfo.userInfo
 * @returns {Promise<boolean>}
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
  ) return true;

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

  console.log('cacheKey:', cacheKey);

  const votes = await cache.get(cacheKey);
  console.log('votes:', votes);
  if (votes >= generalLimit) return false;

  await cache.incr(cacheKey);
  await cache.expire(cacheKey, remainingVotingPeriod);
  await cache.sAdd(`${pollId}|voters`, cacheKey);
  await cache.expire(`${pollId}|voters`, remainingVotingPeriod);

  return true;
};

module.exports = {
  canVoteOnPoll
};
