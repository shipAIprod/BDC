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

cache.on('connect', () => {
  if (process.env.LOG_VERBOSE === '1' || process.env.LOG_VERBOSE === 'true') {
    console.log('Redis connected');
  }
});

cache.on('error', (err) => console.log('Redis error:', err));

const getAsync = promisify(cache.get).bind(cache);
const setexAsync = promisify(cache.setex).bind(cache);
const delAsync = promisify(cache.del).bind(cache);
const incrAsync = promisify(cache.incr).bind(cache);
const expireAsync = promisify(cache.expire).bind(cache);

function withTimeout(promise, ms) {
  return Promise.race([
    promise,
    new Promise((_, reject) => setTimeout(() => reject(new Error('Redis timeout')), ms)),
  ]);
}

// ── Generic JSON cache helpers ──────────────────────────────────────────────

const getJsonCache = async (key, timeoutMs = 500) => {
  try {
    const raw = await withTimeout(getAsync(key), timeoutMs);
    if (raw === null) return null;
    return JSON.parse(raw);
  } catch (err) {
    return null;
  }
};

const setJsonCache = async (key, value, ttlSeconds) => {
  try {
    await setexAsync(key, ttlSeconds, JSON.stringify(value));
  } catch (err) {
    // Non-fatal — vote processing must not fail because of cache writes
  }
};

const getCacheNumber = async (key, timeoutMs = 500) => {
  try {
    const raw = await withTimeout(getAsync(key), timeoutMs);
    return raw !== null ? parseInt(raw, 10) : null;
  } catch (err) {
    return null;
  }
};

const setCacheNumber = async (key, value, ttlSeconds) => {
  try {
    await setexAsync(key, ttlSeconds, value.toString());
  } catch (err) {
    // Non-fatal
  }
};

/**
 * Atomically increment a numeric cache key. Used to prevent response-limit race
 * when multiple votes arrive concurrently—each allowed vote increments so the
 * next request sees the updated count.
 */
const incrCacheNumber = async (key, ttlSeconds, timeoutMs = 500) => {
  try {
    await withTimeout(incrAsync(key), timeoutMs);
    await withTimeout(expireAsync(key, ttlSeconds), timeoutMs);
  } catch (err) {
    // Non-fatal
  }
};

const delCache = async (key, timeoutMs = 500) => {
  try {
    await withTimeout(delAsync(key), timeoutMs);
  } catch (err) {
    // Non-fatal — cache invalidation must not block poll updates
  }
};

/**
 * Invalidate Redis poll cache for receiveSMS when active poll changes.
 * Clears poll:phone:{phoneNumber} so next SMS triggers fresh DB lookup for active poll.
 * @param {string|number|null} phoneNumber - Poll's phone number (station number)
 */
const invalidatePollByPhoneCache = async (phoneNumber) => {
  if (phoneNumber == null || phoneNumber === '') return;
  const str = String(phoneNumber);
  const keys = [`poll:phone:${str}`];
  if (str.length === 11 && str.startsWith('1')) {
    keys.push(`poll:phone:${str.substring(1)}`);
  }
  await Promise.all(keys.map((k) => delCache(k)));
};

// ── canVoteOnPoll (existing) ────────────────────────────────────────────────

/**
 * @param {Object} voteInfo
 * @param {String} voteInfo.source
 * @param {String} voteInfo.voterId
 * @param {Object} voteInfo.pollInfo
 * @param {Object} voteInfo.userInfo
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

  const period = allowedPeriods.includes(generalLimitPeriod) ? generalLimitPeriod : 'year';

  const timeZone = get(voteInfo, 'userInfo.timeZone') || 'UTC';
  const remainingVotingPeriod = moment()
    .tz(timeZone)
    .endOf(period)
    .diff(moment().tz(timeZone), 'seconds');

  const cacheKey = `${voterId}|${pollId}|votes`;
  try {
    const votesRaw = await withTimeout(getAsync(cacheKey), 2000);
    const votes = parseInt(votesRaw, 10) || 0;
    if (votes >= generalLimit) {
      return false;
    }
  } catch (error) {
    console.log('canVoteOnPoll error:', error);
  }

  await cache.incr(cacheKey);
  await cache.expire(cacheKey, remainingVotingPeriod);
  await cache.sadd(`${pollId}|voters`, cacheKey);
  await cache.expire(`${pollId}|voters`, remainingVotingPeriod);

  return true;
};

module.exports = {
  canVoteOnPoll,
  cache,
  delCache,
  getJsonCache,
  getCacheNumber,
  incrCacheNumber,
  invalidatePollByPhoneCache,
  setCacheNumber,
  setJsonCache,
};
