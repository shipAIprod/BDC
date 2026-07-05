/* global describe, it, beforeEach */
process.env.stripeSecretKey = process.env.stripeSecretKey || 'sk_test_dummy';
process.env.stripeWebhookSecret = process.env.stripeWebhookSecret || 'whsec_test';

// LOAD-ORDER RULE: install the stripe mock (whose webhooks.constructEvent skips
// HMAC verification and just JSON-parses the raw body) before requiring the
// module under test, which builds a stripe client at module-load.
const stripeMock = require('../../../test/mocks/stripe');
require.cache[require.resolve('stripe')] = { exports: stripeMock };
try {
  delete require.cache[require.resolve('./event')];
} catch (e) { /* not loaded yet */ }

import { expect, sandbox } from '../../../test/setup';

const event = require('./event').default;
const Plan = require('./plan').default;
const Invoice = require('./invoice').default;
const Customer = require('./customer').default;

const makeReqRes = (payload) => {
  const req = {
    headers: { 'stripe-signature': 'sig_test' },
    rawBody: JSON.stringify(payload),
  };
  const res = {};
  res.status = sandbox.stub().returns(res);
  res.end = sandbox.stub().returns(res);
  const next = sandbox.stub();
  return { req, res, next };
};

describe('api/stripe/event.injest dispatch (smoke)', () => {
  beforeEach(() => {
    sandbox.restore();
  });

  it('acknowledges with 200 and dispatches plan.* to Plan.handle', async () => {
    const planHandle = sandbox.stub(Plan, 'handle').resolves();
    const { req, res, next } = makeReqRes({ type: 'plan.created', data: { object: {} } });

    await event.injest(req, res, next);

    expect(res.status).to.have.been.calledWith(200);
    expect(res.end).to.have.been.called;
    expect(planHandle).to.have.been.calledOnce;
    expect(next).to.not.have.been.called;
  });

  it('dispatches invoice.payment_succeeded to Invoice.handle', async () => {
    const invoiceHandle = sandbox.stub(Invoice, 'handle').resolves();
    const { req, res, next } = makeReqRes({
      type: 'invoice.payment_succeeded',
      data: { object: {} },
    });

    await event.injest(req, res, next);

    expect(invoiceHandle).to.have.been.calledOnce;
    expect(next).to.not.have.been.called;
  });

  it('dispatches customer.subscription.deleted to Customer.handle', async () => {
    const customerHandle = sandbox.stub(Customer, 'handle').resolves();
    const { req, res, next } = makeReqRes({
      type: 'customer.subscription.deleted',
      data: { object: { id: 'sub_x' } },
    });

    await event.injest(req, res, next);

    expect(customerHandle).to.have.been.calledOnce;
    expect(next).to.not.have.been.called;
  });

  it('ignores unhandled event types without dispatching or erroring', async () => {
    const planHandle = sandbox.stub(Plan, 'handle').resolves();
    const invoiceHandle = sandbox.stub(Invoice, 'handle').resolves();
    const customerHandle = sandbox.stub(Customer, 'handle').resolves();
    const { req, res, next } = makeReqRes({ type: 'invoice.upcoming', data: { object: {} } });

    await event.injest(req, res, next);

    expect(res.status).to.have.been.calledWith(200);
    expect(planHandle).to.not.have.been.called;
    expect(invoiceHandle).to.not.have.been.called;
    expect(customerHandle).to.not.have.been.called;
    expect(next).to.not.have.been.called;
  });
});
