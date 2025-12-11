/* global describe, it, before, after, beforeEach, afterEach */
import chai from 'chai';
import sinon from 'sinon';
import sinonChai from 'sinon-chai';
import sequelize from '../src/lib/database';
import mockTwilio from './mocks/twilio';

// Ensure Redis env vars exist for tests
process.env.CACHE_URL = process.env.CACHE_URL || 'localhost';
process.env.CACHE_PORT = process.env.CACHE_PORT || '6379';

// Mock socket.io-emitter to avoid Redis dependency during tests
const noop = () => {};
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
