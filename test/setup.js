/* global describe, it, before, after, beforeEach, afterEach */
import chai from 'chai';
import sinon from 'sinon';
import sinonChai from 'sinon-chai';
import sequelize from '../src/lib/database';
import mockTwilio from './mocks/twilio';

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
