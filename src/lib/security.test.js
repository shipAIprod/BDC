/* global describe, it, before, beforeEach */
// Set environment variables before any imports that might need them
process.env.CACHE_URL = process.env.CACHE_URL || 'localhost';
process.env.CACHE_PORT = process.env.CACHE_PORT || '6379';
// config.jwt.secret is read at module-load from JWT_SECRET; the test/coverage
// npm scripts set it, but default here too so a bare `mocha` run still works.
process.env.JWT_SECRET = process.env.JWT_SECRET || 'test-jwt-secret';

import jwt from 'jsonwebtoken';
import { expect } from '../../test/setup';
import sequelize from '../lib/database';
import { initializeAssociations } from '../models/associations';
import config from '../config/environment';
import * as securityLib from '../lib/security';
import User from '../models/user';

initializeAssociations();

describe('lib/security - JWT sign/verify (smoke)', () => {
  before(async () => {
    await sequelize.authenticate();
    await sequelize.sync({ force: true });
  });

  it('has a jwt secret configured from JWT_SECRET', () => {
    expect(config.jwt.secret).to.equal('test-jwt-secret');
  });

  it('createJwtToken produces a token that jwt.verify round-trips with config.jwt', () => {
    const payload = { id: 42, revision: 3 };
    const token = securityLib.createJwtToken(payload);

    expect(token).to.be.a('string');

    const decoded = jwt.verify(token, config.jwt.secret, {
      issuer: config.jwt.issuer,
    });

    expect(decoded.id).to.equal(42);
    expect(decoded.revision).to.equal(3);
    expect(decoded.iss).to.equal(config.jwt.issuer);
    expect(decoded.jti).to.be.a('string'); // jwtid added by createJwtToken
  });

  it('a token signed with the configured secret fails verification under a different secret', () => {
    const token = securityLib.createJwtToken({ id: 1, revision: 1 });
    let threw = false;
    try {
      jwt.verify(token, 'a-different-secret');
    } catch (err) {
      threw = true;
      expect(err.name).to.equal('JsonWebTokenError');
    }
    expect(threw).to.equal(true);
  });

  describe('login-path token', () => {
    beforeEach(async () => {
      await User.destroy({ where: {}, force: true });
    });

    it('the token minted for a verified user (user.token() -> createJwtToken) verifies', async () => {
      // Seed a verified user the way the app does. The beforeCreate hook hashes
      // the password; `token()` returns the { id, revision } claim set that the
      // login controller passes to securityLib.createJwtToken.
      const user = await User.create({
        email: `login-${Date.now()}@example.com`,
        password: 'S3cret-Password!',
        active: true,
        verified: true,
      });

      const token = securityLib.createJwtToken(user.token());
      const decoded = jwt.verify(token, config.jwt.secret, {
        issuer: config.jwt.issuer,
      });

      expect(decoded.id).to.equal(user.id);
      expect(decoded).to.have.property('revision');
    });

    it('verifyPassword succeeds for the correct password and fails otherwise', async () => {
      const user = await User.create({
        email: `pw-${Date.now()}@example.com`,
        password: 'Right-Password-1!',
        active: true,
        verified: true,
      });

      const ok = await user.verifyPassword('Right-Password-1!');
      const bad = await user.verifyPassword('wrong-password');

      expect(ok).to.equal(true);
      expect(bad).to.equal(false);
    });
  });
});
