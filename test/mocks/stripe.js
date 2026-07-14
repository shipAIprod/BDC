// Mock for the 'stripe' package.
//
// Stripe is consumed two ways in the codebase:
//   import Stripe from 'stripe';   const stripe = Stripe(secret);
//   const stripe = require('stripe')(secret);
// so the module export must be a callable factory returning a client.
//
// Registered by tests via
//   require.cache[require.resolve('stripe')] = { exports: mockStripe };
// BEFORE importing the module under test (load-order rule).
//
// The key behaviour for the webhook test: webhooks.constructEvent skips the
// HMAC signature check and simply JSON-parses the raw body, so tests can drive
// stripe/event.js:injest with an arbitrary { type, data } event object.
function createStripeClient() {
  return {
    webhooks: {
      constructEvent: (rawBody /* , signature, secret */) => {
        if (rawBody == null) return rawBody;
        if (Buffer.isBuffer(rawBody)) return JSON.parse(rawBody.toString());
        return typeof rawBody === 'string' ? JSON.parse(rawBody) : rawBody;
      },
    },
    charges: {
      list: () => Promise.resolve({ data: [] }),
    },
    paymentIntents: {
      list: () => Promise.resolve({ data: [] }),
      create: () => Promise.resolve({ id: 'pi_mock' }),
    },
    coupons: {
      retrieve: () => Promise.resolve(null),
    },
    subscriptions: {
      create: () => Promise.resolve({ id: 'sub_mock' }),
      del: () => Promise.resolve({ id: 'sub_mock', status: 'canceled' }),
    },
    customers: {
      create: () => Promise.resolve({ id: 'cus_mock' }),
    },
  };
}

function Stripe() {
  return createStripeClient();
}

module.exports = Stripe;
module.exports.default = Stripe;
