/* global describe, it, before, after, beforeEach, afterEach */
import request from 'supertest';
import sinon from 'sinon';
import { expect } from '../../../test/setup';
import * as usersLib from '../../lib/users';
import * as responseLimitLib from '../../lib/responseLimit';
import User from '../../models/user';
import { createJwtToken } from '../../lib/security';

const app = require('../../../test/helpers/loadApp');

// Users as the express.js JWT middleware loads them (usersLib.getOne), then hands
// them to permissionApi.isAdmin, which looks for a group named 'Admin'.
const NON_ADMIN = { id: 1, revision: null, groups: [] };
const ADMIN = { id: 2, revision: null, groups: [{ name: 'Admin' }] };
const USERS = { [NON_ADMIN.id]: NON_ADMIN, [ADMIN.id]: ADMIN };

const bearerFor = (user) => `Bearer ${createJwtToken({ id: user.id, revision: user.revision })}`;

describe('Migration routes require an admin', () => {
  let sandbox;
  let getOne;

  beforeEach(() => {
    sandbox = sinon.createSandbox();
    getOne = sandbox.stub(usersLib, 'getOne').callsFake(async (id) => USERS[id] || null);
  });

  afterEach(() => {
    sandbox.restore();
  });

  describe('GET /api/v1/migrate/listPhoneNumbers', () => {
    const url = '/api/v1/migrate/listPhoneNumbers';
    // getListPhoneNumbers builds its twilio client at module load; with the test
    // twilio mock that client is this shared object.
    const twilioClient = require('twilio')();
    let findAll;

    before(() => {
      twilioClient.incomingPhoneNumbers = { list: async () => [] };
    });

    after(() => {
      delete twilioClient.incomingPhoneNumbers;
    });

    beforeEach(() => {
      findAll = sandbox.stub(User, 'findAll').resolves([]);
    });

    it('returns 401 without a token (no longer a public path)', async () => {
      const res = await request(app).get(url);
      expect(res.status).to.equal(401);
      // Empty body = rejected by express-jwt. If the path were still public, the
      // request would reach isAdmin and get { id: 'ADMIN_ACCESS_DENIED' } instead.
      expect(res.body).to.deep.equal({});
      expect(getOne).to.not.have.been.called;
      expect(findAll).to.not.have.been.called;
    });

    it('returns 401 ADMIN_ACCESS_DENIED for a logged-in non-admin', async () => {
      const res = await request(app).get(url).set('Authorization', bearerFor(NON_ADMIN));
      expect(res.status).to.equal(401);
      expect(res.body.id).to.equal('ADMIN_ACCESS_DENIED');
      expect(findAll).to.not.have.been.called;
    });

    it('runs the job for an admin', async () => {
      const res = await request(app).get(url).set('Authorization', bearerFor(ADMIN));
      expect(res.status).to.equal(200);
      expect(res.headers['content-type']).to.match(/text\/csv/);
      expect(res.text.startsWith('PhoneNumber,PhoneSID')).to.equal(true);
      expect(findAll).to.have.been.calledOnce;
    });
  });

  describe('GET /api/v1/response/migrate/plan', () => {
    const url = '/api/v1/response/migrate/plan';
    let migrateUserPlanData;

    beforeEach(() => {
      migrateUserPlanData = sandbox
        .stub(responseLimitLib, 'migrateUserPlanData')
        .resolves({ message: 'migrated', lastEvaluatedKey: null, done: true });
    });

    it('returns 401 without a token (no longer a public path)', async () => {
      const res = await request(app).get(url);
      expect(res.status).to.equal(401);
      expect(res.body).to.deep.equal({}); // rejected by express-jwt, not by isAdmin
      expect(migrateUserPlanData).to.not.have.been.called;
    });

    it('returns 401 ADMIN_ACCESS_DENIED for a logged-in non-admin', async () => {
      const res = await request(app).get(url).set('Authorization', bearerFor(NON_ADMIN));
      expect(res.status).to.equal(401);
      expect(res.body.id).to.equal('ADMIN_ACCESS_DENIED');
      expect(migrateUserPlanData).to.not.have.been.called;
    });

    it('runs the job for an admin', async () => {
      const res = await request(app).get(url).set('Authorization', bearerFor(ADMIN));
      expect(res.status).to.equal(200);
      expect(res.body).to.deep.equal({ message: 'migrated', lastKey: null, done: true });
      expect(migrateUserPlanData).to.have.been.calledOnce;
    });
  });
});
