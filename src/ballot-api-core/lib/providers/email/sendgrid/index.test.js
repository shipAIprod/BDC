/* global describe, it, beforeEach, afterEach */
// MERGE NOTE (backmerge preprod -> new-preprod-infra, 2026-08-18):
// Both branches independently added this file. They are kept together here:
//   * 'providers/email/sendgrid.email (smoke)'  — from new-preprod-infra: payload + attachment shape
//   * 'BAL-5685 SendGrid provider FROM address' — from preprod: sender-hardening regression guards
// The smoke test's FROM assertion was updated: after BAL-5685 the provider resolves
// `config.SENDGRID_FROM_EMAIL || process.env.SENDGRID_FROM_EMAIL`, so config wins over the
// env var. The original assertion expected the env value and would now fail.
//
// LOAD-ORDER RULE: register the @sendgrid/mail mock in require.cache and set the
// env the provider reads at module-load BEFORE requiring the module under test.
// We use require() (not import) for the provider so the ordering is guaranteed
// regardless of ES-module import hoisting.
process.env.SENDGRID_API_KEY = process.env.SENDGRID_API_KEY || 'SG.test-key';
process.env.SENDGRID_FROM_EMAIL = 'support@example.com';

const sgMock = require('../../../../../../test/mocks/sendgrid');
require.cache[require.resolve('@sendgrid/mail')] = { exports: sgMock };
// If the provider was already loaded (e.g. via the app-boot smoke test), drop it
// so it re-binds to the mock we just installed.
try {
  delete require.cache[require.resolve('./index')];
} catch (e) { /* not loaded yet */ }

import sinon from 'sinon';
import { expect, sandbox } from '../../../../../../test/setup';
import config from '../../../../../config/environment';

const sendgrid = require('./index');

const OLD_SENDER = 'supportdesk@digitaljoy.media';

describe('providers/email/sendgrid.email (smoke)', () => {
  beforeEach(() => {
    sandbox.restore();
  });

  it('calls sgMail.send with the expected to/from/subject/html payload', async () => {
    const sendStub = sandbox.stub(sgMock, 'send').resolves([{ statusCode: 202 }, {}]);

    await sendgrid.email({
      to: 'recipient@example.com',
      subject: 'Hello there',
      body: '<h1>Body HTML</h1>',
    });

    expect(sendStub).to.have.been.calledOnce;
    const message = sendStub.getCall(0).args[0];
    expect(message.to).to.equal('recipient@example.com');
    expect(message.subject).to.equal('Hello there');
    expect(message.html).to.equal('<h1>Body HTML</h1>');
    // BAL-5685: config sender takes precedence over the env var.
    expect(message.from).to.deep.equal({
      name: 'Digital Joy Support',
      email: config.SENDGRID_FROM_EMAIL,
    });
  });

  it('attaches a single attachment as base64 when provided', async () => {
    const sendStub = sandbox.stub(sgMock, 'send').resolves([{ statusCode: 202 }, {}]);

    await sendgrid.email({
      to: 'recipient@example.com',
      subject: 'Report',
      body: 'see attached',
      attachment: { data: 'a,b,c', type: 'text/csv' },
    });

    const message = sendStub.getCall(0).args[0];
    expect(message.attachments).to.be.an('array').with.lengthOf(1);
    expect(message.attachments[0].content).to.equal(Buffer.from('a,b,c').toString('base64'));
    expect(message.attachments[0].type).to.equal('text/csv');
    expect(message.attachments[0].disposition).to.equal('attachment');
  });
});

// BAL-5685: the SendGrid FROM address must never be the old sender or blank.
// The provider historically read process.env.SENDGRID_FROM_EMAIL directly, which
// is unset in some deploy envs (e.g. k8s staging overlay). Harden it to resolve
// from the baked-in config (common.js = new sender) with the env var as fallback.
describe('BAL-5685 SendGrid provider FROM address', () => {
  let sendStub;
  let savedEnv;

  beforeEach(() => {
    sandbox.restore();
    sendStub = sinon.stub(sgMock, 'send').resolves([{ statusCode: 202 }, {}]);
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
