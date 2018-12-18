import Redis from 'redis';
import crypto from 'crypto';
import hashGen from 'hash.js';

const cache = Redis.createClient({
  host: process.env.CACHE_URL || '127.0.0.1',
  port: process.env.CACHE_PORT || 6379
});
const fiveMinutes = 60 * 5;

const uuidv4 = () =>
  'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    var r = Math.random() * 16 | 0,
      v = c == 'x' ? r : (r & 0x3 | 0x8);
    return v.toString(16);
  });

const pseudoRandomString = (cb) => {
  crypto.randomBytes(48, function(err, buffer) {
    if (err) {
      setTimeout(() => pseudoRandomString(cb), 0);
    } else {
      cb(buffer.toString('hex'));
    }
  });
};

// Generate id & secret pair
const create = (cb) => {
  pseudoRandomString((secret) => {
    const id = uuidv4();
    cache.setex(id, fiveMinutes, hashGen.sha256().update(secret).digest('hex'));
    cb({
      id,
      secret
    });
  });
};

// Save the token for this id
const setToken = ({ id, token }, cb) => {
  cache.get(id, (err, data) => {
    if (err || !data) {
      return cb(true);
    }
    cache.setex(`${id}_token`, fiveMinutes, token);
    cb(null);
  });
};

// Retrieve the token given an id & secret pair
const getToken = ({ id, secret }, cb) => {
  cache.get(id, (err, data) => {
    if (err || !data || hashGen.sha256().update(secret).digest('hex') !== data) {
      return cb(true);
    }
    cache.get(`${id}_token`, (err, data) => {
      if (err || !data) {
        return cb(true);
      }
      cb(null, data);
    });
  });
};

export default {
  create,
  setToken,
  getToken
};
