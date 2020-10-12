import Redis from 'redis';
const { promisify } = require('util');
import * as Sentry from '@sentry/node';
const cache = Redis.createClient({
  host: process.env.CACHE_URL || '127.0.0.1',
  port: process.env.CACHE_PORT || 6379
});
const Redlock = require('redlock');
const expiryMilliseconds = 20000;

const redlock = new Redlock(
  [ cache ],
  {
    driftFactor: 0.01,
    retryCount:  0,
    retryDelay:  200,
    retryJitter:  200
  }
);

redlock.on('clientError', (err) => {
  Sentry.captureException(err, { data: { message: 'Error when setting poll activation lock' } });
});

const set = async (userId) => {
  try {
    return await redlock.lock(`lock-poll-activate-${userId}`, expiryMilliseconds);
  } catch (error) {
    throw new Error('Activation is in progress');
  }
};

export default {
  set
};