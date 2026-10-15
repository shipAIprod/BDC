import { Op } from 'sequelize';
import jwt from 'jsonwebtoken';
import User from '../../models/user';
import { sendEmail } from '../../api/email/email.controller';
import BallotError from '../errors/BallotError';

const REMINDER_DAYS = 5;
const DEFAULT_BATCH_LIMIT = 200;

const buildVerifyLink = (email, name) => {
  const token = jwt.sign(
    {
      email,
      name,
    },
    'secret',
  );
  return `${process.env.SERVER_ORIGIN}${process.env.API_ROOT}api/v1/registration/verify?token=${token}`;
};

const buildReminderBody = (name, verifyLink) => `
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

/**
 * Send the one-time verification reminder for a single user row.
 * @returns {'sent'|'skipped_verified'|'skipped_already_sent'}
 */
export const sendReminderForUser = async (user) => {
  if (!user) {
    throw new BallotError({
      message: 'User not found',
      id: 'SEND_VERIFICATION_REMINDER_USER_NOT_FOUND',
      statusCode: 404,
    });
  }

  if (user.verified) {
    return 'skipped_verified';
  }

  if (user.verificationReminderSent) {
    return 'skipped_already_sent';
  }

  const name = user.name || 'there';
  const verifyLink = buildVerifyLink(user.email, name);

  await sendEmail({
    subject: 'Almost There! Verify Your Digital Joy Engage Account to Get Started',
    body: buildReminderBody(name, verifyLink),
    email: user.email,
  });

  await User.update(
    { verificationReminderSent: true },
    { where: { id: user.id } },
  );

  return 'sent';
};

/**
 * Users eligible for the 5-day unverified reminder.
 * At least REMINDER_DAYS old, still unverified, reminder not yet sent.
 */
export const findUsersDueForVerificationReminder = async ({
  limit = DEFAULT_BATCH_LIMIT,
  now = new Date(),
} = {}) => {
  const cutoff = new Date(now.getTime() - REMINDER_DAYS * 24 * 60 * 60 * 1000);

  return User.findAll({
    where: {
      verified: false,
      verificationReminderSent: false,
      date_created: {
        [Op.lte]: cutoff,
      },
    },
    order: [['date_created', 'ASC']],
    limit,
  });
};

/**
 * Scheduled job entry: find due users and send reminders once each.
 */
export const runVerificationReminderJob = async ({ limit = DEFAULT_BATCH_LIMIT } = {}) => {
  const users = await findUsersDueForVerificationReminder({ limit });
  const summary = {
    considered: users.length,
    sent: 0,
    skippedVerified: 0,
    skippedAlreadySent: 0,
    failed: 0,
    errors: [],
  };

  for (const user of users) {
    try {
      // Re-read to avoid races if user verified between query and send
      const fresh = await User.findByPk(user.id);
      const result = await sendReminderForUser(fresh);
      if (result === 'sent') summary.sent += 1;
      else if (result === 'skipped_verified') summary.skippedVerified += 1;
      else if (result === 'skipped_already_sent') summary.skippedAlreadySent += 1;
    } catch (err) {
      summary.failed += 1;
      summary.errors.push({
        userId: user.id,
        email: user.email,
        message: err && err.message ? err.message : String(err),
      });
    }
  }

  return summary;
};
