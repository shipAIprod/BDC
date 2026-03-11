/* global describe, it, before, after, beforeEach, afterEach */
import chai from 'chai';
import sinon from 'sinon';
import sinonChai from 'sinon-chai';
import sequelize from '../src/lib/database';
import mockTwilio from './mocks/twilio';

// Ensure Redis env vars exist for tests
process.env.CACHE_URL = process.env.CACHE_URL || 'localhost';
process.env.CACHE_PORT = process.env.CACHE_PORT || '6379';

// Mock Redis client to avoid Redis dependency during tests
const noop = () => {};
const mockRedisClient = (options) => {
  // Create a mock client that matches redis v2 API (callback-based)
  // All methods must be actual functions to work with promisify
  const client = {
    get: function(key, callback) {
      if (callback) {
        setImmediate(() => callback(null, null));
      }
    },
    set: function(key, value, callback) {
      if (callback) {
        setImmediate(() => callback(null, 'OK'));
      }
    },
    setex: function(key, seconds, value, callback) {
      if (callback) {
        setImmediate(() => callback(null, 'OK'));
      }
    },
    incr: function(key, callback) {
      if (callback) {
        setImmediate(() => callback(null, 1));
      }
    },
    incrby: function(key, increment, callback) {
      if (typeof increment === 'function') {
        callback = increment;
      }
      if (callback) {
        setImmediate(() => callback(null, 1));
      }
    },
    decrby: function(key, decrement, callback) {
      if (typeof decrement === 'function') {
        callback = decrement;
      }
      if (callback) {
        setImmediate(() => callback(null, 0));
      }
    },
    expire: function(key, seconds, callback) {
      if (callback) {
        setImmediate(() => callback(null, 1));
      }
    },
    sadd: function(key, member, callback) {
      if (callback) {
        setImmediate(() => callback(null, 1));
      }
    },
    smembers: function(key, callback) {
      if (callback) {
        setImmediate(() => callback(null, []));
      }
    },
    keys: function(pattern, callback) {
      if (callback) {
        setImmediate(() => callback(null, [])); // no keys in tests
      }
    },
    del: function(keys, callback) {
      if (callback) {
        setImmediate(() => callback(null, 0));
      }
    },
    eval: function(script, numKeys, ...args) {
      const callback = args[args.length - 1];
      if (typeof callback === 'function') {
        setImmediate(() => callback(null, 1)); // pretend success
      }
    },
    publish: function(channel, message, callback) {
      if (typeof callback === 'function') {
        setImmediate(() => callback(null, 1));
      }
    },
    subscribe: noop,
    on: function(event, handler) {
      // Silently handle event listeners (connect, error, etc.)
      return client;
    },
    connect: noop,
    quit: noop,
    end: noop
  };
  return client;
};

// Mock redis module using Module interceptor
const Module = require('module');
const originalRequire = Module.prototype.require;

// Create the mock redis module object
const mockRedisModule = {
  createClient: mockRedisClient
};

// For ES6 default imports, also add default property
Object.defineProperty(mockRedisModule, 'default', {
  value: mockRedisModule,
  enumerable: true
});

Module.prototype.require = function(...args) {
  if (args[0] === 'redis') {
    return mockRedisModule;
  }
  return originalRequire.apply(this, args);
};

// Also cache the mock for require.cache approach (for modules already loaded)
try {
  const redisPath = require.resolve('redis');
  require.cache[redisPath] = { exports: mockRedisModule };
} catch (e) {
  // Module not yet loaded, will be intercepted by Module.prototype.require
}

// Mock socket.io-emitter to avoid Redis dependency during tests
const mockEmitter = () => {
  const inRoom = () => ({ emit: noop });
  const ofNamespace = () => ({ in: inRoom });
  return { of: ofNamespace, redis: { on: noop } };
};
require.cache[require.resolve('socket.io-emitter')] = { exports: mockEmitter };

// Mock Twilio module
require.cache[require.resolve('twilio')] = {
  exports: mockTwilio
};

// Setup chai
chai.use(sinonChai);

// Export test utilities and hooks
export const expect = chai.expect;
export const sandbox = sinon.createSandbox();
export const hooks = {
  mochaHooks: {
    beforeAll: async () => {
      await sequelize.authenticate();
      await sequelize.sync({ force: true });
    },
    afterAll: async () => {
      await sequelize.close();
    },
    beforeEach: async () => {
      await Promise.all(
        Object.values(sequelize.models).map((model) =>
          model.destroy({ truncate: true, cascade: true })
        )
      );
    },
    afterEach: () => {
      sandbox.restore();
    }
  }
};
