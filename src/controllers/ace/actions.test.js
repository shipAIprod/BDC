/* global describe, it, beforeEach */
import { reserveAccount } from './actions';
import { expect, sandbox } from '../../../test/setup';
import getUser from '../user/get';

describe('ACE Actions', () => {
  beforeEach(() => {
    sandbox.restore();
  });

  describe('reserveAccount', () => {
    it('should reserve an account', async () => {
      sandbox.stub(getUser, 'byGroup').resolves({ accountName: 'test-account' });

      const accountName = await reserveAccount(['room1', 'room2']);
      expect(accountName).to.equal('test-account');
    });

    it('should return null if no account is available', async () => {
      sandbox.stub(getUser, 'byGroup').rejects(new Error('Not found'));

      const accountName = await reserveAccount(['room1', 'room2']);
      expect(accountName).to.be.null;
    });

    it('should return null if account has no accountName', async () => {
      sandbox.stub(getUser, 'byGroup').resolves({ });

      const accountName = await reserveAccount(['room1', 'room2']);
      expect(accountName).to.be.undefined;
    });
  });
});
