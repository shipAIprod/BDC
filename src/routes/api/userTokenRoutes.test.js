/* global describe, it, beforeEach, afterEach */
import request from 'supertest';
import sinon from 'sinon';
import jwt from 'jsonwebtoken';
import { expect } from '../../../test/setup';
import * as userLib from '../../ballot-api-core/lib/user';
import * as userTokenLib from '../../ballot-api-core/lib/userToken';
import { createJwtToken } from '../../lib/security';

const app = require('../../../test/helpers/loadApp');

// Accounts as Sequelize returns them from getByAccountName (primary key attribute `id`).
const OWNER = { id: 7, accountName: 'owner-acct' };
const OTHER = { id: 8, accountName: 'other-acct' };
const ACCOUNTS = { [OWNER.accountName]: OWNER, [OTHER.accountName]: OTHER };

const TOKENS = {
  'tok-own': { userTokenId: 'tok-own', userId: OWNER.id, token: 'own-token-value' },
  'tok-other': { userTokenId: 'tok-other', userId: OTHER.id, token: 'other-token-value' },
};

// Real dashboard tokens: same payload and signer (JWT_SECRET) as dashboard login.
const bearerFor = (account) => `Bearer ${createJwtToken({ id: account.id, revision: null })}`;

describe('Producer-mode token routes (/api/user/:accountName/token)', () => {
  let sandbox;
  let stubs;

  beforeEach(() => {
    sandbox = sinon.createSandbox();
    stubs = {
      getByAccountName: sandbox
        .stub(userLib, 'getByAccountName')
        .callsFake(async (name) => ACCOUNTS[name] || null),
      generateUserToken: sandbox
        .stub(userTokenLib, 'generateUserToken')
        .resolves({ userTokenId: 'tok-new', token: 'new-token-value' }),
      getTokenByUser: sandbox.stub(userTokenLib, 'getTokenByUser').resolves({
        ...TOKENS['tok-own'],
        producerMode: true,
        expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
      }),
      getUserTokenById: sandbox
        .stub(userTokenLib, 'getUserTokenById')
        .callsFake(async (id) => TOKENS[id] || null),
      // Like Sequelize's destroy(): resolves to the number of rows deleted.
      deleteUserToken: sandbox.stub(userTokenLib, 'deleteUserToken').resolves(1),
    };
  });

  afterEach(() => {
    sandbox.restore();
  });

  describe('POST /api/user/:accountName/token', () => {
    const url = `/api/user/${OWNER.accountName}/token`;

    it('returns 401 without a token', async () => {
      const res = await request(app).post(url);
      expect(res.status).to.equal(401);
      expect(stubs.getByAccountName).to.not.have.been.called;
      expect(stubs.generateUserToken).to.not.have.been.called;
    });

    it('returns 401 for a token signed with another secret', async () => {
      const forged = jwt.sign({ id: OWNER.id, revision: null }, 'not-the-real-secret');
      const res = await request(app).post(url).set('Authorization', `Bearer ${forged}`);
      expect(res.status).to.equal(401);
      expect(stubs.generateUserToken).to.not.have.been.called;
    });

    it("returns 403 with another account's token", async () => {
      const res = await request(app).post(url).set('Authorization', bearerFor(OTHER));
      expect(res.status).to.equal(403);
      expect(res.body).to.deep.equal({ error: 'Forbidden' });
      expect(stubs.generateUserToken).to.not.have.been.called;
    });

    it('returns 403 for an account that does not exist', async () => {
      const res = await request(app)
        .post('/api/user/no-such-acct/token')
        .set('Authorization', bearerFor(OWNER));
      expect(res.status).to.equal(403);
      expect(stubs.generateUserToken).to.not.have.been.called;
    });

    it("succeeds with the owner's token", async () => {
      const res = await request(app).post(url).set('Authorization', bearerFor(OWNER));
      expect(res.status).to.equal(200);
      expect(res.body.userTokenId).to.equal('tok-new');
      expect(stubs.generateUserToken).to.have.been.calledOnceWith(OWNER.id); // not NaN
    });
  });

  describe('GET /api/user/:accountName/token', () => {
    const url = `/api/user/${OWNER.accountName}/token`;

    it('returns 401 without a token', async () => {
      const res = await request(app).get(url);
      expect(res.status).to.equal(401);
      expect(stubs.getTokenByUser).to.not.have.been.called;
    });

    it("returns 403 with another account's token", async () => {
      const res = await request(app).get(url).set('Authorization', bearerFor(OTHER));
      expect(res.status).to.equal(403);
      expect(stubs.getTokenByUser).to.not.have.been.called;
    });

    it("succeeds with the owner's token", async () => {
      const res = await request(app).get(url).set('Authorization', bearerFor(OWNER));
      expect(res.status).to.equal(200);
      expect(res.body.userTokenId).to.equal('tok-own');
      expect(res.body.expired).to.equal(false);
      expect(stubs.getTokenByUser).to.have.been.calledOnceWith(OWNER.id); // not NaN
    });
  });

  describe('DELETE /api/user/:accountName/token/:userTokenId', () => {
    const url = `/api/user/${OWNER.accountName}/token/tok-own`;

    it('returns 401 without a token', async () => {
      const res = await request(app).delete(url);
      expect(res.status).to.equal(401);
      expect(stubs.deleteUserToken).to.not.have.been.called;
    });

    it("returns 403 with another account's token", async () => {
      const res = await request(app).delete(url).set('Authorization', bearerFor(OTHER));
      expect(res.status).to.equal(403);
      expect(stubs.deleteUserToken).to.not.have.been.called;
    });

    it('returns 403 when the token being deleted belongs to another account', async () => {
      const res = await request(app)
        .delete(`/api/user/${OWNER.accountName}/token/tok-other`)
        .set('Authorization', bearerFor(OWNER));
      expect(res.status).to.equal(403);
      expect(stubs.deleteUserToken).to.not.have.been.called;
    });

    it("responds 200 { deleted: 1 } with the owner's token, without hanging", async () => {
      // .timeout() turns a hang (the old res.send(<row count>) bug) into a fast,
      // explicit failure instead of a mocha timeout.
      const res = await request(app)
        .delete(url)
        .set('Authorization', bearerFor(OWNER))
        .timeout(1500);
      expect(res.status).to.equal(200);
      expect(res.body).to.deep.equal({ deleted: 1 });
      expect(stubs.deleteUserToken).to.have.been.calledOnceWith(OWNER.id, 'own-token-value');
    });

    it('responds 404 when no row was deleted', async () => {
      stubs.deleteUserToken.resolves(0);
      const res = await request(app)
        .delete(url)
        .set('Authorization', bearerFor(OWNER))
        .timeout(1500);
      expect(res.status).to.equal(404);
      expect(res.body).to.deep.equal({ error: 'Token not found' });
    });

    it('keeps the existing 200 failure body for an unknown userTokenId', async () => {
      const res = await request(app)
        .delete(`/api/user/${OWNER.accountName}/token/tok-missing`)
        .set('Authorization', bearerFor(OWNER))
        .timeout(1500);
      expect(res.status).to.equal(200);
      expect(res.body.id).to.equal('DELETE_USER_TOKEN');
      expect(res.body.status).to.equal(404);
      expect(stubs.deleteUserToken).to.not.have.been.called;
    });
  });
});
