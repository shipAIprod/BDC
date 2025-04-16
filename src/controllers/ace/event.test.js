/* global describe, it, beforeEach */
import { expect, sandbox } from '../../../test/setup';
import clients from '../../api/event/clients';
import * as actions from './actions';
import sequelize from '../../../src/lib/database';
import { getAccount } from './event';  // Import getAccount directly

describe('ACE Event Controller', () => {
  beforeEach(() => {
    sandbox.restore();
  });

  describe('getAccount', () => {
    it('should successfully reserve an account', async () => {
      // Stub dependencies
      const transaction = {
        commit: sandbox.stub().resolves(),
        rollback: sandbox.stub().resolves()
      };
      sandbox.stub(sequelize, 'transaction').resolves(transaction);
      sandbox.stub(clients, 'getRooms').resolves(['room1', 'room2']);
      sandbox.stub(actions, 'reserveAccount').resolves('test-account');

      // Test the function
      const accountName = await getAccount();

      // Assertions
      expect(accountName).to.equal('test-account');
      expect(clients.getRooms).to.have.been.calledWith('/ACEPoll');
      expect(transaction.commit).to.have.been.called;
    });

    it('should throw error when reservation fails', async () => {
      // Stub dependencies to simulate failure
      sandbox.stub(clients, 'getRooms').rejects(new Error('Network error'));

      // Test error case
      try {
        await getAccount();
        expect.fail('Should have thrown an error');
      } catch (error) {
        expect(error.message).to.equal('Failed to reserve an account');
      }
    });
  });
});