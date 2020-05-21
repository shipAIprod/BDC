import Redis from 'redis';
const { promisify } = require('util');
const cache = Redis.createClient({
  host: process.env.CACHE_URL || '127.0.0.1',
  port: process.env.CACHE_PORT || 6379
});
const getAsync = promisify(cache.get).bind(cache);
const expirySeconds = 30;

const set = (userId) => cache.setex(`lock-poll-activate-${userId}`, expirySeconds, 1);

const get = (userId) => getAsync(`lock-poll-activate-${userId}`);

const isLocked = async (userId) => {
  try {
    return !!(await get(userId));
  } catch (e) {
    return false;
  }
};

const unlock = (userId) => cache.del(`lock-poll-activate-${userId}`);

export default {
  isLocked,
  set,
  unlock
};