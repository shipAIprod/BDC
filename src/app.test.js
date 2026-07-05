/* global describe, it, before, after */
// Set env before requiring the app graph.
process.env.CACHE_URL = process.env.CACHE_URL || 'localhost';
process.env.CACHE_PORT = process.env.CACHE_PORT || '6379';
process.env.JWT_SECRET = process.env.JWT_SECRET || 'test-jwt-secret';
process.env.stripeSecretKey = process.env.stripeSecretKey || 'sk_test_dummy';

// LOAD-ORDER RULE: the app graph pulls in api/assets which does
// `import sharp from 'sharp'`. sharp's native binary is not built in this
// environment, so require('sharp') throws at load. Install a lightweight mock
// (used only at call-time in the real code) BEFORE requiring the app.
const sharpMock = function sharp() {
  const chain = {
    resize: () => chain,
    toFormat: () => chain,
    toBuffer: async () => Buffer.from(''),
    jpeg: () => chain,
    png: () => chain,
  };
  return chain;
};
sharpMock.fit = { inside: 'inside', cover: 'cover' };
require.cache[require.resolve('sharp')] = { exports: sharpMock };

// The central twilio mock (test/setup.js) only stubs the client factory; the app
// graph also does `import { jwt } from 'twilio'` (ballot-api-core/lib/video.js)
// and reads jwt.AccessToken.VideoGrant at module-load. Augment the already-cached
// twilio mock in place so we do not replace it (twilioService tests rely on the
// same singleton) — just add the missing jwt namespace.
const twilioCacheEntry = require.cache[require.resolve('twilio')];
if (twilioCacheEntry && twilioCacheEntry.exports && !twilioCacheEntry.exports.jwt) {
  function AccessToken() {}
  AccessToken.VideoGrant = function VideoGrant() {};
  AccessToken.prototype.addGrant = function addGrant() {};
  AccessToken.prototype.toJwt = function toJwt() { return 'mock.jwt.token'; };
  twilioCacheEntry.exports.jwt = { AccessToken };
}

// api/event.js wires socket.io to the socket.io-redis adapter, which drives
// psubscribe on the (mocked) redis client that does not implement pub/sub.
// Swap the redis adapter for socket.io's built-in in-memory adapter for tests.
const SocketAdapter = require('socket.io-adapter');
require.cache[require.resolve('socket.io-redis')] = { exports: () => SocketAdapter };

import request from 'supertest';
import { expect } from '../test/setup';

// config/auth.js constructs passport OAuth strategies at module-load and each
// requires a clientID. The config singleton was already built (via setup.js
// loading the DB/config graph) with undefined OAuth env vars, so setting env now
// is too late — mutate the cached config object in place before requiring app.
const config = require('./config/environment');
['google', 'facebook', 'microsoft'].forEach((provider) => {
  config.oauth.providers[provider] = {
    ...config.oauth.providers[provider],
    clientId: 'test-client-id',
    clientSecret: 'test-client-secret',
    callbackURL: 'http://localhost/auth/callback',
  };
});
// TODO(bug): config/environment/index.js:36,39 merges the per-env config file
// via require() without unwrapping Babel's `{ default }` interop wrapper. This
// only affects test.js — the ONLY env file authored with `export default` (so
// require() returns `{ default: {...} }` and its overrides get stranded under a
// `.default` key). prod.js/staging.js/preprod.js/local.js/common.js all use
// `module.exports` and merge correctly — verified: prod merges fine, no stray
// `.default`. So this is a TEST-ONLY inconsistency, NOT a prod config issue.
// Consequence here: config.port stays at base 9000 instead of test.js's 9999.
// We listen on an ephemeral port (0) rather than fix it (out of scope).
config.port = 0;
config.ip = '127.0.0.1';

// Require (not import) so the mocks/config above are guaranteed to be in place first.
const app = require('./app');

describe('app boot (smoke)', () => {
  before(async () => {
    // app.js starts listening inside database.sync().then(...); wait for it.
    const deadline = Date.now() + 5000;
    while (!app.mainServer && Date.now() < deadline) {
      await new Promise((r) => setTimeout(r, 50));
    }
  });

  after((done) => {
    if (app.mainServer && app.mainServer.listening) {
      app.mainServer.close(() => done());
    } else {
      done();
    }
  });

  it('require("./app") exports an express application without throwing', () => {
    expect(app).to.be.a('function'); // express app is a function
    expect(app.listen).to.be.a('function');
  });

  it('starts an HTTP server that is listening', () => {
    expect(app.mainServer).to.exist;
    expect(app.mainServer.listening).to.equal(true);
  });

  it('responds to a trivial unauthenticated GET with a non-5xx status', async () => {
    // supertest binds its own ephemeral port from the express app, so this does
    // not depend on the app.mainServer listener above.
    const res = await request(app).get('/');
    expect(res.status).to.be.below(500);
  });
});
