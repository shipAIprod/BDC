import moment from 'moment';
import { Op } from 'sequelize';
import jwt from 'jsonwebtoken';
import User from '../models/user';
import * as EmailController from '../api/email/email.controller';

export const REMINDER_DELAY_DAYS = 5;
export const REMINDER_MAX_AGE_DAYS = 30;
export const VERIFICATION_REMINDER_SUBJECT =
  'Almost There! Verify Your Digital Joy Engage Account to Get Started';

export const generateVerificationToken = (email, name) => {
  return jwt.sign({ email, name }, 'secret');
};

export const buildVerificationLink = (token) => {
  return `${process.env.SERVER_ORIGIN}${process.env.API_ROOT}api/v1/registration/verify?token=${token}`;
};

export const buildReminderEmailBody = (name, verifyLink) => {
  return `
      <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto;">
        <p>Hello ${name},</p>
        
        <p>We noticed you haven't verified your Digital Joy Engage account yet. Verifying only takes a minute and allows you to start creating and engaging with your audience.</p>
        
        <div style="text-align: center; margin: 30px 0;">
          <a href="${verifyLink}" 
             style="display: inline-block; padding: 12px 30px; background-color: #4CAF50; color: #ffffff; text-decoration: none; border-radius: 5px; font-weight: bold;">
            Verify Your Account
          </a>
        </div>
        
        <p>If you didn't create this account, you can ignore this email.</p>
        
        <p>Thank you,<br/>Digital Joy Team</p>
      </div>
    `;
};

export const findUsersDueForVerificationReminder = (now = new Date()) => {
  const cutoff = moment(now).subtract(REMINDER_DELAY_DAYS, 'days').toDate();
  const floor = moment(now).subtract(REMINDER_MAX_AGE_DAYS, 'days').toDate();

  return User.findAll({
    where: {
      verified: false,
      verificationReminderSent: false,
      date_created: { [Op.lte]: cutoff, [Op.gte]: floor },
    },
    attributes: ['id', 'email', 'name', 'verified', 'verificationReminderSent'],
  });
};

/**
 * Send the 5-day verification reminder to one user.
 * Skips verified users and users who already received it.
 */
export const sendVerificationReminderToUser = async ({ email, name }) => {
  const user = await User.findOne({ where: { email } });
  if (!user) {
    const error = new Error('User not found');
    error.code = 'USER_NOT_FOUND';
    throw error;
  }

  if (user.verified) {
    return { status: 'skipped', reason: 'User already verified, reminder not sent' };
  }

  if (user.verificationReminderSent) {
    return { status: 'skipped', reason: 'Reminder already sent, skipping' };
  }

  const displayName = name || user.name;
  const token = generateVerificationToken(email, displayName);
  const verifyLink = buildVerificationLink(token);
  const body = buildReminderEmailBody(displayName, verifyLink);

  await EmailController.sendEmail({
    subject: VERIFICATION_REMINDER_SUBJECT,
    body,
    email,
  });

  await User.update(
    { verificationReminderSent: true },
    { where: { email, verified: false, verificationReminderSent: false } },
  );

  return { status: 'sent' };
};

/**
 * Daily job: remind users who signed up 5+ days ago and are still unverified.
 * Safe to run more than once — each user is emailed at most once.
 */
export const runVerificationReminderJob = async () => {
  const users = await findUsersDueForVerificationReminder();
  const result = {
    sent: 0,
    skipped: 0,
    failed: 0,
    errors: [],
  };

  console.log(
    `[verificationReminder] ${users.length} unverified user(s) created ${REMINDER_DELAY_DAYS}–${REMINDER_MAX_AGE_DAYS} days ago`,
  );

  for (const user of users) {
    try {
      const sendResult = await sendVerificationReminderToUser({
        email: user.email,
        name: user.name,
      });
      if (sendResult.status === 'sent') {
        result.sent += 1;
      } else {
        result.skipped += 1;
      }
    } catch (err) {
      result.failed += 1;
      result.errors.push({
        email: user.email,
        message: err && err.message ? err.message : String(err),
      });
      console.error(`[verificationReminder] failed for ${user.email}:`, err);
    }
  }

  console.log('[verificationReminder] complete', {
    sent: result.sent,
    skipped: result.skipped,
    failed: result.failed,
  });

  return result;
};
