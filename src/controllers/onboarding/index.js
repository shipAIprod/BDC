import Onboarding from '../../models/onboarding';
import User from '../../models/user';
import * as emailLib from '../../lib/email';
import BallotError from '../../lib/errors/BallotError';
import * as Sentry from '@sentry/node';

/**
 * Save onboarding data for a user
 * @param {Number} userId - User ID
 * @param {Object} data - Onboarding data { industry, useCases, goals }
 * @returns {Promise<Object>} Saved onboarding data
 */
export const save = async (userId, data) => {
  // Check if user has already completed onboarding
  const user = await User.findByPk(userId);
  if (!user) {
    throw new BallotError({
      message: 'User not found',
      id: 'ONBOARDING_USER_NOT_FOUND',
      statusCode: 404,
    });
  }

  if (user.onboardingCompleted) {
    // If onboarding is already completed, return existing data without updating
    const existingOnboarding = await Onboarding.findOne({
      where: { userId },
    });

    if (existingOnboarding) {
      return {
        id: existingOnboarding.id,
        userId: existingOnboarding.userId,
        industry: existingOnboarding.industry,
        useCases: existingOnboarding.useCases,
        goals: existingOnboarding.goals,
        completedAt: existingOnboarding.completedAt,
        completed: !!existingOnboarding.completedAt,
      };
    }

    // If no onboarding record exists but user is marked as completed, return empty response
    return {
      completed: true,
    };
  }

  // Check if onboarding record already exists (even if not completed)
  const existingOnboarding = await Onboarding.findOne({
    where: { userId },
  });

  if (existingOnboarding) {
    // If onboarding record exists, return it
    return {
      id: existingOnboarding.id,
      userId: existingOnboarding.userId,
      industry: existingOnboarding.industry,
      useCases: existingOnboarding.useCases,
      goals: existingOnboarding.goals,
      completedAt: existingOnboarding.completedAt,
      completed: !!existingOnboarding.completedAt,
    };
  }

  const { industry, useCases, goals } = data;

  // Create new onboarding record
  const onboarding = await Onboarding.create({
    userId,
    industry,
    useCases: useCases || null,
    goals: goals || null,
    completedAt: new Date(),
  });

  // Update user's onboarding_completed flag
  await User.update(
    { onboardingCompleted: true },
    { where: { id: userId } }
  );

  // Send notification email
  emailLib
    .sendOnboardingNotificationEmail(userId, {
      industry: onboarding.industry,
      useCases: onboarding.useCases,
      goals: onboarding.goals,
    })
    .catch((emailError) => {
      console.error('Failed to send onboarding notification email:', emailError);
      Sentry.captureException(emailError);
    });

  return {
    id: onboarding.id,
    userId: onboarding.userId,
    industry: onboarding.industry,
    useCases: onboarding.useCases,
    goals: onboarding.goals,
    completedAt: onboarding.completedAt,
    completed: !!onboarding.completedAt,
  };
};

