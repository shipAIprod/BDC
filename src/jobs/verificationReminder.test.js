/* global describe, it, beforeEach */
process.env.SERVER_ORIGIN = process.env.SERVER_ORIGIN || 'https://engage.example.com';
process.env.API_ROOT = process.env.API_ROOT || '/';
process.env.SENDGRID_API_KEY = process.env.SENDGRID_API_KEY || 'SG.test-key';

import jwt from 'jsonwebtoken';
import { Op } from 'sequelize';
import { expect, sandbox } from '../../test/setup';
import User from '../models/user';
import * as EmailController from '../api/email/email.controller';
import {
  REMINDER_DELAY_DAYS,
  REMINDER_MAX_AGE_DAYS,
  VERIFICATION_REMINDER_SUBJECT,
  buildReminderEmailBody,
  buildVerificationLink,
  generateVerificationToken,
  runVerificationReminderJob,
  sendVerificationReminderToUser,
} from './verificationReminder';

const unverifiedUser = (overrides = {}) => ({
  id: 1,
  email: 'alex@example.com',
  name: 'Alex',
  verified: false,
  verificationReminderSent: false,
  ...overrides,
});

describe('jobs/verificationReminder', () => {
  beforeEach(() => {
    sandbox.restore();
  });

  describe('email content', () => {
    it('uses the defined subject', () => {
      expect(VERIFICATION_REMINDER_SUBJECT).to.equal(
        'Almost There! Verify Your Digital Joy Engage Account to Get Started',
      );
    });

    it('body matches the defined copy and includes the verify CTA', () => {
      const link = 'https://engage.example.com/api/v1/registration/verify?token=abc';
      const body = buildReminderEmailBody('Alex', link);

      expect(body).to.include('Hello Alex,');
      expect(body).to.include(
        "We noticed you haven't verified your Digital Joy Engage account yet. Verifying only takes a minute and allows you to start creating and engaging with your audience.",
      );
      expect(body).to.include('Verify Your Account');
      expect(body).to.include(`href="${link}"`);
      expect(body).to.include("If you didn't create this account, you can ignore this email.");
      expect(body).to.include('Thank you,');
      expect(body).to.include('Digital Joy Team');
    });

    it('verification link uses the existing registration verify flow', () => {
      const token = generateVerificationToken('alex@example.com', 'Alex');
      const link = buildVerificationLink(token);
      const decoded = jwt.verify(token, 'secret');

      expect(link).to.equal(
        `${process.env.SERVER_ORIGIN}${process.env.API_ROOT}api/v1/registration/verify?token=${token}`,
      );
      expect(decoded.email).to.equal('alex@example.com');
      expect(decoded.name).to.equal('Alex');
    });
  });

  describe('sendVerificationReminderToUser', () => {
    it('does not send when the account is already verified', async () => {
      sandbox.stub(User, 'findOne').resolves(unverifiedUser({ verified: true }));
      const sendStub = sandbox.stub(EmailController, 'sendEmail').resolves();
      const updateStub = sandbox.stub(User, 'update').resolves([1]);

      const result = await sendVerificationReminderToUser({
        email: 'alex@example.com',
        name: 'Alex',
      });

      expect(result.status).to.equal('skipped');
      expect(sendStub).to.not.have.been.called;
      expect(updateStub).to.not.have.been.called;
    });

    it('does not send a second reminder to the same user', async () => {
      sandbox.stub(User, 'findOne').resolves(
        unverifiedUser({ verificationReminderSent: true }),
      );
      const sendStub = sandbox.stub(EmailController, 'sendEmail').resolves();

      const result = await sendVerificationReminderToUser({
        email: 'alex@example.com',
        name: 'Alex',
      });

      expect(result.status).to.equal('skipped');
      expect(sendStub).to.not.have.been.called;
    });

    it('sends the reminder and marks it sent for an unverified user', async () => {
      sandbox.stub(User, 'findOne').resolves(unverifiedUser());
      const sendStub = sandbox.stub(EmailController, 'sendEmail').resolves();
      const updateStub = sandbox.stub(User, 'update').resolves([1]);

      const result = await sendVerificationReminderToUser({
        email: 'alex@example.com',
        name: 'Alex',
      });

      expect(result.status).to.equal('sent');
      expect(sendStub).to.have.been.calledOnce;
      const payload = sendStub.getCall(0).args[0];
      expect(payload.subject).to.equal(VERIFICATION_REMINDER_SUBJECT);
      expect(payload.email).to.equal('alex@example.com');
      expect(payload.body).to.include('Hello Alex,');
      expect(payload.body).to.include('api/v1/registration/verify?token=');
      expect(updateStub).to.have.been.calledWith(
        { verificationReminderSent: true },
        {
          where: {
            email: 'alex@example.com',
            verified: false,
            verificationReminderSent: false,
          },
        },
      );
    });
  });

  describe('runVerificationReminderJob', () => {
    it(`selects unverified users created ${REMINDER_DELAY_DAYS}–${REMINDER_MAX_AGE_DAYS} days ago and skips verified or already-reminded users`, async () => {
      const dueUser = unverifiedUser({ id: 10, email: 'due@example.com', name: 'Due' });
      sandbox.stub(User, 'findAll').resolves([dueUser]);
      sandbox.stub(User, 'findOne').resolves(dueUser);
      sandbox.stub(EmailController, 'sendEmail').resolves();
      sandbox.stub(User, 'update').resolves([1]);

      const result = await runVerificationReminderJob();

      expect(User.findAll).to.have.been.calledOnce;
      const where = User.findAll.getCall(0).args[0].where;
      expect(where.verified).to.equal(false);
      expect(where.verificationReminderSent).to.equal(false);
      expect(where.date_created[Op.lte]).to.be.instanceOf(Date);
      expect(where.date_created[Op.gte]).to.be.instanceOf(Date);
      expect(result.sent).to.equal(1);
      expect(result.skipped).to.equal(0);
      expect(result.failed).to.equal(0);
    });

    it('does not send when a selected user verifies before the email goes out', async () => {
      sandbox.stub(User, 'findAll').resolves([unverifiedUser()]);
      sandbox.stub(User, 'findOne').resolves(unverifiedUser({ verified: true }));
      const sendStub = sandbox.stub(EmailController, 'sendEmail').resolves();

      const result = await runVerificationReminderJob();

      expect(result.sent).to.equal(0);
      expect(result.skipped).to.equal(1);
      expect(sendStub).to.not.have.been.called;
    });
  });
});
