/* global describe, it, before, beforeEach */
// Set env before anything that reads it at module-load.
process.env.CACHE_URL = process.env.CACHE_URL || 'localhost';
process.env.CACHE_PORT = process.env.CACHE_PORT || '6379';
process.env.stripeSecretKey = process.env.stripeSecretKey || 'sk_test_dummy';

// LOAD-ORDER RULE: install the stripe mock before requiring the module under
// test (and its coupon dependency), both of which build a stripe client at
// module-load. require() (not import) keeps this ordering deterministic.
const stripeMock = require('../../../test/mocks/stripe');
require.cache[require.resolve('stripe')] = { exports: stripeMock };
try {
  delete require.cache[require.resolve('./subscription')];
  delete require.cache[require.resolve('./coupon')];
} catch (e) { /* not loaded yet */ }

import { expect, sandbox } from '../../../test/setup';
import sequelize from '../../lib/database';
import { initializeAssociations } from '../../models/associations';
import User from '../../models/user';
import UserSettings from '../../models/user_settings';

const subscription = require('./subscription').default;

// The DB-mutating helper (updateSubscriptionByUserId) is not exported directly;
// it is exercised through the exported create(), whose only external dependency
// is stripe.subscriptions.create (supplied by the mock). The assertions below
// target the SQLite side effects.
describe('controllers/payment/subscription (smoke)', () => {
  const OWNER_ID = 3001;

  before(async () => {
    await sequelize.authenticate();
    await sequelize.sync({ force: true });
    initializeAssociations();
  });

  beforeEach(async () => {
    sandbox.restore();
    await UserSettings.destroy({ where: {}, force: true });
    await User.destroy({ where: {}, force: true });
    // Explicit PK: autoincrement PKs can persist as NULL under the in-memory
    // SQLite test DB after a destroy (Sequelize 5 + paranoid); production MySQL
    // is unaffected. Pinning ids keeps the where-clause updates deterministic.
    await User.create({
      id: OWNER_ID,
      email: `sub-${Date.now()}@example.com`,
      password: 'Passw0rd-1!',
      active: true,
      verified: true,
      isPaidUser: false,
    });
    await UserSettings.create({ userId: OWNER_ID });
  });

  it('create() sets UserSettings.stripeSubscriptionId and flips User.isPaidUser', async () => {
    const result = await subscription.create({
      customer: 'cus_test',
      user: { id: OWNER_ID },
      plan: { externalId: 'price_test' },
      coupon: undefined,
    });

    expect(result).to.have.property('id', 'sub_mock');

    const settings = await UserSettings.findOne({ where: { userId: OWNER_ID } });
    expect(settings.stripeSubscriptionId).to.equal('sub_mock');

    const user = await User.findOne({ where: { userId: OWNER_ID } });
    expect(user.isPaidUser).to.equal(true);
  });

  it('create() throws a BallotError when the plan has no externalId', async () => {
    let threw = false;
    try {
      await subscription.create({
        customer: 'cus_test',
        user: { id: OWNER_ID },
        plan: {},
        coupon: undefined,
      });
    } catch (err) {
      threw = true;
      expect(err.id).to.equal('CREATE_SUBSCRIPTION');
    }
    expect(threw).to.equal(true);
  });
});
