// Loads the full express app for route-level tests (supertest).
//
// Applies the same load-time mocks as src/app.test.js; see the comments there for
// why each one is needed. Every step is idempotent, so this works whether or not
// app.test.js has already loaded the app (require() caches it either way).

process.env.CACHE_URL = process.env.CACHE_URL || 'localhost';
process.env.CACHE_PORT = process.env.CACHE_PORT || '6379';
process.env.JWT_SECRET = process.env.JWT_SECRET || 'test-jwt-secret';
process.env.stripeSecretKey = process.env.stripeSecretKey || 'sk_test_dummy';
// Production keeps the app-user and dashboard secrets equal (see lib/startupChecks).
process.env.APP_USER_JWT_SECRET = process.env.APP_USER_JWT_SECRET || process.env.JWT_SECRET;

// sharp's native binary isn't needed: install a call-time mock before loading the app.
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

// The twilio mock from test/setup.js lacks the jwt namespace read by video.js.
const twilioCacheEntry = require.cache[require.resolve('twilio')];
if (twilioCacheEntry && twilioCacheEntry.exports && !twilioCacheEntry.exports.jwt) {
  function AccessToken() {}
  AccessToken.VideoGrant = function VideoGrant() {};
  AccessToken.prototype.addGrant = function addGrant() {};
  AccessToken.prototype.toJwt = function toJwt() { return 'mock.jwt.token'; };
  twilioCacheEntry.exports.jwt = { AccessToken };
}

// Use socket.io's in-memory adapter instead of the redis one.
const SocketAdapter = require('socket.io-adapter');
require.cache[require.resolve('socket.io-redis')] = { exports: () => SocketAdapter };

// Passport OAuth strategies need a clientID at module load.
const config = require('../../src/config/environment');
['google', 'facebook', 'microsoft'].forEach((provider) => {
  config.oauth.providers[provider] = {
    ...config.oauth.providers[provider],
    clientId: 'test-client-id',
    clientSecret: 'test-client-secret',
    callbackURL: 'http://localhost/auth/callback',
  };
});
config.port = 0;
config.ip = '127.0.0.1';

const app = require('../../src/app');

// app.js initializes Sentry with the production DSN whenever NODE_ENV !== 'local',
// and its error handler reports 401s such as permissionApi.isAdmin's. Switch the
// client off so expected test failures are never sent to the real project.
const Sentry = require('@sentry/node');
const sentryClient = Sentry.getCurrentHub().getClient();
if (sentryClient) {
  sentryClient.getOptions().enabled = false;
}

module.exports = app;
