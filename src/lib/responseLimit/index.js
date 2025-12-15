import Sequelize from 'sequelize';
import { getCountryCallingCode } from 'libphonenumber-js';
import { Op } from 'sequelize';

import database from '../database';
import BallotError from '../errors/BallotError';
import User from '../../models/user';
import UserSettings from '../../models/user_settings';
import WebPoll from '../../models/web_poll';
import PollVoter from '../../models/poll_voter';
import Feedback from '../../models/feedback';
import UserPollResponses from '../../models/user_poll_responses';

export const updateLimit = async ({ plan, userId }, replace = false) => {
  try {
    const updateData = {
      planLimit: replace
        ? plan.responses
        : Sequelize.literal(`planLimit + ${plan.responses}`),
      notification: {},
    };

    await User.update(updateData, {
      where: { id: userId },
    });

    const updatedUser = await User.findByPk(userId);
    return updatedUser.get({ plain: true });
  } catch (e) {
    throw new BallotError({
      message: e,
      id: 'UPDATE_LIMIT',
      statusCode: 500,
    });
  }
};

export const getMonthlyLimit = (planLimit) => {
  const freeTrialResponses = 150;
  const hasBonus = (planLimit - freeTrialResponses) % 12 === 0;
  if (!hasBonus) {
    return Math.ceil(planLimit / 12);
  }

  const baseYearlyResponses = planLimit - freeTrialResponses;
  return Math.ceil(baseYearlyResponses / 12) + freeTrialResponses;
};

export const getPlanInfo = async (userId) => {
  try {
    const user = await User.findByPk(userId);
    if (!user) {
      throw new BallotError({
        message: 'User not found',
        id: 'GET_PLAN_INFO',
        statusCode: 404,
      });
    }

    return {
      planLimit: user.planLimit,
    };
  } catch (e) {
    throw new BallotError({
      message: e,
      id: 'GET_PLAN_INFO',
      statusCode: 500,
    });
  }
};

export const updatePhoneNumber = async (userId, phoneNumber, countryCode) => {
  try {
    countryCode = !countryCode ? '1' : getCountryCallingCode(countryCode);
    phoneNumber = !phoneNumber ? 0 : +`${countryCode}${phoneNumber}`;

    await User.update({ phoneNumber }, { where: { id: userId } });

    const updatedUser = await User.findByPk(userId);
    return updatedUser.get({ plain: true });
  } catch (err) {
    console.error('Unable to updatePhoneNumber:', err);
    throw err;
  }
};

export const insertResponseLimitsForExistingUsers = async () => {
  try {
    const userCount = await User.count();

    if (!userCount) {
      const users = await database.query(
        `SELECT u.userId, u.email, pl.value, u.phoneNumber, u.countryCode FROM auth_user as u
          INNER JOIN plan_limits as pl ON u.planId=pl.id`,
        { type: Sequelize.QueryTypes.SELECT }
      );

      for (const user of users) {
        const countryCode = !user.countryCode
          ? '1'
          : getCountryCallingCode(user.countryCode);
        const phoneNumber = !user.phoneNumber
          ? 0
          : +`${countryCode}${user.phoneNumber}`;

        await User.update(
          {
            planLimit: user.value,
            phoneNumber: phoneNumber,
            email: user.email,
            notification: {},
          },
          { where: { id: user.userId } }
        );
      }
    }
  } catch (err) {
    throw new BallotError({
      message: err,
      id: 'INSERT_RESPONSE_LIMITS_FOR_EXISTING_USERS',
    });
  }
};

export const migrateUserPlanData = async (startKey = null) => {
  try {
    const limit = 5000;
    const offset = startKey ? parseInt(startKey) : 0;

    const users = await User.findAll({
      limit,
      offset,
      include: [
        {
          model: UserSettings,
          required: false,
        },
      ],
    });

    if (!users.length) {
      return {
        message: 'No more users to process',
        lastEvaluatedKey: null,
        done: true,
      };
    }

    console.log(`Processing batch of ${users.length} users`);
    const userIds = users.map((u) => u.id);

    // Get MySQL data for current batch
    const mysqlData = await database.query(
      `SELECT u.userId, u.email, pl.name as plan_length_name, us.activatingDate as activating_date
       FROM auth_user as u
       INNER JOIN plans p ON u.planId = p.id
       INNER JOIN plan_lengths pl ON p.lengthId = pl.id
       LEFT JOIN user_settings us ON u.userId = us.userId
       WHERE u.userId IN (:userIds)`,
      {
        replacements: { userIds },
        type: Sequelize.QueryTypes.SELECT,
      }
    );

    // Process current batch
    const batchSize = 25;
    for (let i = 0; i < users.length; i += batchSize) {
      const batch = users.slice(i, i + batchSize);
      const updates = batch
        .map((user) => {
          const mysqlUser = mysqlData.find((m) => m.userId === user.id);
          if (!mysqlUser) {
            console.log('No MySQL user found for user:', user.id);
            return null;
          }

          // Format the date or use current date as fallback
          const activatingDate = mysqlUser.activating_date
            ? new Date(mysqlUser.activating_date).toISOString()
            : new Date().toISOString();

          console.log('Updating user:', {
            userId: user.id,
            planLengthName: mysqlUser.plan_length_name,
            activatingDate,
            rawActivatingDate: mysqlUser.activating_date,
          });

          return User.update(
            {
              planLengthName: mysqlUser.plan_length_name || 'monthly',
              planActivatingDate: activatingDate,
            },
            { where: { id: user.id } }
          );
        })
        .filter(Boolean);

      await Promise.all(updates);
      console.log(`Processed sub-batch ${Math.floor(i / batchSize) + 1}`);
    }

    const nextOffset = offset + users.length;
    return {
      message: 'Batch processed successfully',
      lastEvaluatedKey: nextOffset.toString(),
      done: users.length < limit,
    };
  } catch (err) {
    console.error('Migration batch failed:', err);
    throw new BallotError({
      message: err,
      id: 'MIGRATE_USER_PLAN_DATA',
      statusCode: 500,
    });
  }
};

const getBillingPeriod = (activatingDate) => {
  const planStartDate = new Date(activatingDate);
  const today = new Date();
  const monthsDiff =
    (today.getFullYear() - planStartDate.getFullYear()) * 12 +
    (today.getMonth() - planStartDate.getMonth());

  const currentPeriodStart = new Date(
    Date.UTC(
      planStartDate.getUTCFullYear(),
      planStartDate.getUTCMonth() + monthsDiff,
      planStartDate.getUTCDate(),
      0,
      0,
      0,
      0
    )
  );

  if (today.getUTCDate() < planStartDate.getUTCDate()) {
    currentPeriodStart.setUTCMonth(currentPeriodStart.getUTCMonth() - 1);
  }

  const currentPeriodEnd = new Date(
    Date.UTC(
      currentPeriodStart.getUTCFullYear(),
      currentPeriodStart.getUTCMonth() + 1,
      currentPeriodStart.getUTCDate(),
      23,
      59,
      59,
      999
    )
  );

  // Format month prefix for filtering
  const formatMonthPrefix = (date) => {
    const months = [
      'Jan',
      'Feb',
      'Mar',
      'Apr',
      'May',
      'Jun',
      'Jul',
      'Aug',
      'Sep',
      'Oct',
      'Nov',
      'Dec',
    ];
    return `${months[date.getUTCMonth()]} ${date.getUTCFullYear()}`;
  };

  const startMonthYear = formatMonthPrefix(currentPeriodStart);
  const endMonthYear = formatMonthPrefix(currentPeriodEnd);

  return [startMonthYear, endMonthYear, currentPeriodStart, currentPeriodEnd];
};

/**
 * Gets the number of responses received in the current billing period.
 * If plan started on Jan 10th:
 * - On March 5th: counts Feb 10th to March 10th
 * - On March 15th: counts March 10th to April 10th
 *
 * @param {number} userId - The ID of the poll creator
 * @returns {Promise<number>} The number of responses in current period
 */
export const getMonthlyResponseCount = async (userId) => {
  try {
    const userSettings = await UserSettings.findOne({ where: { userId } });
    if (!userSettings) {
      console.log('No user settings found for user');
      return 0;
    }

    const [, , currentPeriodStart, currentPeriodEnd] =
      getBillingPeriod(userSettings.activatingDate);

    // Convert billing period to DATEONLY strings (UTC)
    const startDateStr = currentPeriodStart.toISOString().slice(0, 10);
    const endDateStr = currentPeriodEnd.toISOString().slice(0, 10);

    const rows = await UserPollResponses.findAll({
      where: {
        userId: +userId,
        type: {
          [Op.in]: ['Vote', 'Feedback'],
        },
        date: {
          [Op.between]: [startDateStr, endDateStr],
        },
      },
      raw: true,
    });

    if (!rows || rows.length === 0) return 0;

    // Sum all values in Overall JSON for each row
    const totalCount = rows.reduce((sum, row) => {
      const overall = row.Overall || {};
      const values = Object.values(overall).filter(
        (v) => typeof v === 'number'
      );
      const rowTotal = values.reduce((s, v) => s + v, 0);
      return sum + rowTotal;
    }, 0);

    return totalCount;
  } catch (e) {
    console.error('Error getting monthly count:', e);
    throw e;
  }
};
