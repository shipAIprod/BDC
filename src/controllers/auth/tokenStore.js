import Redis from 'redis';
import crypto from 'crypto';
import hashGen from 'hash.js';
import utils from '../../helpers/utils';

const cache = Redis.createClient({
  host: process.env.CACHE_URL || '127.0.0.1',
  port: process.env.CACHE_PORT || 6379
});
const fiveMinutes = 60 * 5;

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
    const id = utils.uuidv4();
    cache.setex(id, fiveMinutes, hashGen.sha256().update(secret).digest('hex'));
    cb({
      id,
      secret
    });
  });
};

// Save the message for this id (token || error string)
const setMessage = ({ id, message, isError }, cb) => {
  console.log('setMessage', id, message, isError);
  cache.get(id, (err, data) => {
    console.log('cache check', id, err, data);
    if (err || !data) {
      return cb(true);
    }
    const content = {
      [isError ? 'error' : 'token']: message
    };
    cache.setex(`${id}_message`, fiveMinutes, JSON.stringify(content));
    cb(null);
  });
};

// Retrieve the message given an id & secret pair
const getMessage = ({ id, secret }, cb) => {
  cache.get(id, (err, data) => {
    if (err || !data || hashGen.sha256().update(secret).digest('hex') !== data) {
      return cb(true);
    }
    cache.get(`${id}_message`, (err, data) => {
      if (err || !data) {
        return cb(true);
      }
      try {
        cb(null, JSON.parse(data));
      } catch(e) {
        cb(null, {});
      }
    });
  });
};

export default {
  create,
  setMessage,
  getMessage
};
