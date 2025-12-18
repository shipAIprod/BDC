import User from '../../models/user';
import UserSettings from '../../models/user_settings';
import * as planLib from '../../lib/plans';
import BallotError from '../errors/BallotError';

/**
 * Get user data needed for onboarding notification email
 * @param {Number} userId - User ID
 * @returns {Promise<Object>} Object with user, plan, planStartDate, planExpiryDate
 */
export const getUserDataForEmail = async (userId) => {
  try {
    // Get user data
    const user = await User.findByPk(userId);
    if (!user) {
      throw new BallotError({
        message: 'User not found',
        id: 'ONBOARDING_EMAIL_USER_NOT_FOUND',
        statusCode: 404,
      });
    }

    // Get user plan
    const plan = await planLib.getByPlanId(user.planId);
    if (!plan) {
      throw new BallotError({
        message: 'Plan not found',
        id: 'ONBOARDING_EMAIL_PLAN_NOT_FOUND',
        statusCode: 404,
      });
    }

    // Get user settings for dates
    const userSettings = await UserSettings.findOne({
      where: { userId },
    });

    // Calculate plan start date
    const planStartDate = userSettings && userSettings.activatingDate
      ? new Date(userSettings.activatingDate).toISOString().split('T')[0]
      : new Date().toISOString().split('T')[0];

    // Calculate expiration date based on plan length
    const activatingDate = userSettings && userSettings.activatingDate
      ? new Date(userSettings.activatingDate)
      : new Date();

    let planExpiryDate = new Date(activatingDate);
    if (plan.length === 'year') {
      planExpiryDate.setFullYear(planExpiryDate.getFullYear() + 1);
    } else if (plan.length === 'month') {
      planExpiryDate.setMonth(planExpiryDate.getMonth() + 1);
    } else {
      // Default to 30 days if length is not specified
      planExpiryDate.setDate(planExpiryDate.getDate() + 30);
    }

    return {
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
      },
      plan: {
        id: plan.id,
        name: plan.name,
      },
      planStartDate,
      planExpiryDate: planExpiryDate.toISOString().split('T')[0],
    };
  } catch (err) {
    throw new BallotError({
      message: err.message || err,
      id: 'ONBOARDING_GET_USER_DATA',
      statusCode: 500,
    });
  }
};

