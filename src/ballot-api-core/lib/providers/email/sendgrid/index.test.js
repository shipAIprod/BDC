/* global describe, it, beforeEach, afterEach */
// BAL-5685: the SendGrid FROM address must never be the old sender or blank.
// The provider historically read process.env.SENDGRID_FROM_EMAIL directly, which
// is unset in some deploy envs (e.g. k8s staging overlay). Harden it to resolve
// from the baked-in config (common.js = new sender) with the env var as fallback.

import sinon from 'sinon';
import { expect } from '../../../../../../test/setup';
import config from '../../../../../config/environment';

const sgMail = require('@sendgrid/mail');

const OLD_SENDER = 'supportdesk@digitaljoy.media';

describe('BAL-5685 SendGrid provider FROM address', () => {
  let sendStub;
  let savedEnv;

  beforeEach(() => {
    sendStub = sinon.stub(sgMail, 'send').resolves([{ statusCode: 202 }, {}]);
    savedEnv = process.env.SENDGRID_FROM_EMAIL;
  });

  afterEach(() => {
    sendStub.restore();
    if (savedEnv === undefined) {
      delete process.env.SENDGRID_FROM_EMAIL;
    } else {
      process.env.SENDGRID_FROM_EMAIL = savedEnv;
    }
    delete require.cache[require.resolve('./index')];
  });

  function loadProvider() {
    delete require.cache[require.resolve('./index')];
    return require('./index');
  }

  it('config carries the new sender (guards common.js from regressing)', () => {
    expect(config.SENDGRID_FROM_EMAIL).to.be.a('string');
    expect(config.SENDGRID_FROM_EMAIL).to.not.equal(OLD_SENDER);
    expect(config.SENDGRID_FROM_EMAIL).to.match(/@digitaljoytechsupport\.com$/);
  });

  it('falls back to config sender when the env var is unset', async () => {
    delete process.env.SENDGRID_FROM_EMAIL;
    const provider = loadProvider();
    await provider.email({ to: 'x@y.com', subject: 's', body: 'b' });
    const msg = sendStub.firstCall.args[0];
    expect(msg.from.email).to.equal(config.SENDGRID_FROM_EMAIL);
    expect(msg.from.email).to.not.equal(OLD_SENDER);
    expect(msg.from.email).to.not.be.empty;
  });

  it('falls back to config sender when the env var is empty string', async () => {
    process.env.SENDGRID_FROM_EMAIL = '';
    const provider = loadProvider();
    await provider.email({ to: 'x@y.com', subject: 's', body: 'b' });
    const msg = sendStub.firstCall.args[0];
    expect(msg.from.email).to.equal(config.SENDGRID_FROM_EMAIL);
    expect(msg.from.email).to.not.be.empty;
  });

  it('never sends from the old digitaljoy.media address even if env is stale', async () => {
    process.env.SENDGRID_FROM_EMAIL = OLD_SENDER;
    const provider = loadProvider();
    await provider.email({ to: 'x@y.com', subject: 's', body: 'b' });
    const msg = sendStub.firstCall.args[0];
    expect(msg.from.email).to.not.equal(OLD_SENDER);
  });
});
