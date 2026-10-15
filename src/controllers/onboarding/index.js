import Onboarding from '../../models/onboarding';
import User from '../../models/user';
import UserSettings from '../../models/user_settings';
import * as emailLib from '../../lib/email';
import * as onboardingLib from '../../lib/onboarding';
import * as planLib from '../../lib/plans';
import * as hubspotLib from '../../lib/hubspot';
import BallotError from '../../lib/errors/BallotError';
import * as Sentry from '@sentry/node';
import {
  isValidIndustry,
  isValidUsage,
  isValidGoals,
  getIndustryLabel,
  ONBOARDING_USAGE,
  ONBOARDING_GOALS,
} from '../../lib/onboarding/constants';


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
      // Parse stored JSON data
      const industryResponse = JSON.parse(existingOnboarding.industry);
      const useCasesResponse = existingOnboarding.useCases ? JSON.parse(existingOnboarding.useCases) : null;
      const goalsResponse = existingOnboarding.goals ? JSON.parse(existingOnboarding.goals) : null;

      return {
        id: existingOnboarding.id,
        userId: existingOnboarding.userId,
        industry: industryResponse,
        useCases: useCasesResponse,
        goals: goalsResponse,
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
    // Parse stored JSON data
    const industryResponse = JSON.parse(existingOnboarding.industry);
    const useCasesResponse = existingOnboarding.useCases ? JSON.parse(existingOnboarding.useCases) : null;
    const goalsResponse = existingOnboarding.goals ? JSON.parse(existingOnboarding.goals) : null;

    return {
      id: existingOnboarding.id,
      userId: existingOnboarding.userId,
      industry: industryResponse,
      useCases: useCasesResponse,
      goals: goalsResponse,
      completedAt: existingOnboarding.completedAt,
      completed: !!existingOnboarding.completedAt,
    };
  }

  const { industry, useCases, goals } = data;

  // Validate industry
  if (!isValidIndustry(industry)) {
    throw new BallotError({
      message: 'Invalid industry value',
      id: 'ONBOARDING_INVALID_INDUSTRY',
      statusCode: 400,
    });
  }

  // Validate usage if provided
  if (useCases !== null && useCases !== undefined && !isValidUsage(useCases)) {
    throw new BallotError({
      message: 'Invalid usage values',
      id: 'ONBOARDING_INVALID_USAGE',
      statusCode: 400,
    });
  }

  // Validate goals if provided
  if (goals !== null && goals !== undefined && !isValidGoals(goals)) {
    throw new BallotError({
      message: 'Invalid goals values',
      id: 'ONBOARDING_INVALID_GOALS',
      statusCode: 400,
    });
  }

  // Prepare data for storage: store both internal ID and label
  const industryData = {
    id: industry,
    label: getIndustryLabel(industry),
  };

  const useCasesData = useCases && useCases.length > 0
    ? useCases.map((id) => ({
        id: id,
        label: ONBOARDING_USAGE[id] || null,
      }))
    : null;

  const goalsData = goals && goals.length > 0
    ? goals.map((id) => ({
        id: id,
        label: ONBOARDING_GOALS[id] || null,
      }))
    : null;

  // Create new onboarding record
  const onboarding = await Onboarding.create({
    userId,
    industry: JSON.stringify(industryData),
    useCases: useCasesData ? JSON.stringify(useCasesData) : null,
    goals: goalsData ? JSON.stringify(goalsData) : null,
    completedAt: new Date(),
  });

  // Update user's onboarding_completed flag
  await User.update(
    { onboardingCompleted: true },
    { where: { userId } }
  );

  // Get user settings and plan data once
  const userSettings = await UserSettings.findOne({
    where: { userId },
  });
  const plan = await planLib.getByPlanId(user.planId);

  if (!plan) {
    throw new BallotError({
      message: 'Plan not found',
      id: 'ONBOARDING_PLAN_NOT_FOUND',
      statusCode: 404,
    });
  }

  // Get email data (reuses user, plan, userSettings)
  const emailData = await onboardingLib.getPlanDataForEmail(plan, userSettings);

  // Send internal notification email
  emailLib
    .sendOnboardingNotificationEmail({
      user,
      plan,
      planStartDate: emailData.planStartDate,
      planExpiryDate: emailData.planExpiryDate,
      onboardingData: {
        industry: industryData,
        useCases: useCasesData,
        goals: goalsData,
      },
    })
    .catch((emailError) => {
      console.error('Failed to send onboarding notification email:', emailError);
      Sentry.captureException(emailError);
    });

    // Get or create HubSpot contact
    let hubspotContact = null;
    try {
      hubspotContact = await onboardingLib.getOrCreateHubSpotCustomer({
        user,
        plan,
        userSettings,
      });
      console.log('hubspotContact', hubspotContact);
    } catch (err) {
      console.warn('HubSpot contact get/create failed:', err);
      Sentry.captureException(err);
    }
    
    // Sync onboarding data to HubSpot if not already synced
    // Extract internal IDs from stored data (which includes both ID and label)
    if (!onboarding.onboardingSyncedAt) {
      try {
        // Parse stored JSON to extract internal IDs
        const industryStored = JSON.parse(onboarding.industry);
        const useCasesStored = onboarding.useCases ? JSON.parse(onboarding.useCases) : null;
        const goalsStored = onboarding.goals ? JSON.parse(onboarding.goals) : null;

        // Extract internal IDs for HubSpot (only IDs, not labels)
        const industryId = industryStored.id;
        const usageIds = useCasesStored ? useCasesStored.map((item) => item.id) : null;
        const goalsIds = goalsStored ? goalsStored.map((item) => item.id) : null;

        // Use the contact we just created, or let sendOnboardingToHubspot find it by email
        await hubspotLib.sendOnboardingToHubspot({
          email: user.email,
          name: user.name,
          plan: plan.name,
          expiresAt: userSettings ? userSettings.expiresAt : undefined,
          createdAt: user.date_created,
          industry: industryId,
          usage: usageIds,
          goals: goalsIds,
          contact: hubspotContact,
          completedAt: onboarding.completedAt,
        });
        onboarding.onboardingSyncedAt = new Date();
        await onboarding.save();
      } catch (err) {
        console.error('Failed to sync onboarding data to HubSpot:', err);
        Sentry.captureException(err);
      }
    }

  // Parse stored data for response
  const industryResponse = JSON.parse(onboarding.industry);
  const useCasesResponse = onboarding.useCases ? JSON.parse(onboarding.useCases) : null;
  const goalsResponse = onboarding.goals ? JSON.parse(onboarding.goals) : null;

  return {
    id: onboarding.id,
    userId: onboarding.userId,
    industry: industryResponse,
    useCases: useCasesResponse,
    goals: goalsResponse,
    completedAt: onboarding.completedAt,
    completed: !!onboarding.completedAt,
  };
};

/**
 * Get onboarding data for a user
 * @param {Number} userId - User ID
 * @returns {Promise<Object|null>} Onboarding data or null if not found
 */
export const get = async (userId) => {
  const onboarding = await Onboarding.findOne({
    where: { userId },
  });

  if (!onboarding) {
    return null;
  }

  // Parse stored JSON data
  const industryResponse = JSON.parse(onboarding.industry);
  const useCasesResponse = onboarding.useCases ? JSON.parse(onboarding.useCases) : null;
  const goalsResponse = onboarding.goals ? JSON.parse(onboarding.goals) : null;

  return {
    id: onboarding.id,
    userId: onboarding.userId,
    industry: industryResponse,
    useCases: useCasesResponse,
    goals: goalsResponse,
    completedAt: onboarding.completedAt,
    completed: !!onboarding.completedAt,
  };
};

/**
 * Update industry for a user's onboarding
 * @param {Number} userId - User ID
 * @param {String} industry - Industry ID
 * @returns {Promise<Object>} Updated onboarding data
 */
export const updateIndustry = async (userId, industry) => {
  const user = await User.findByPk(userId);
  if (!user) {
    throw new BallotError({
      message: 'User not found',
      id: 'ONBOARDING_USER_NOT_FOUND',
      statusCode: 404,
    });
  }

  // Validate industry
  if (!isValidIndustry(industry)) {
    throw new BallotError({
      message: 'Invalid industry value',
      id: 'ONBOARDING_INVALID_INDUSTRY',
      statusCode: 400,
    });
  }

  // Find existing onboarding record
  let onboarding = await Onboarding.findOne({
    where: { userId },
  });

  if (!onboarding) {
    // Create new onboarding record if it doesn't exist
    const industryData = {
      id: industry,
      label: getIndustryLabel(industry),
    };

    onboarding = await Onboarding.create({
      userId,
      industry: JSON.stringify(industryData),
      useCases: null,
      goals: null,
    });
  } else {
    // Update existing onboarding record
    const industryData = {
      id: industry,
      label: getIndustryLabel(industry),
    };

    onboarding.industry = JSON.stringify(industryData);
    await onboarding.save();
  }

  // Sync industry to HubSpot
  try {
    await hubspotLib.updateIndustryInHubspot({
      email: user.email,
      industry: industry,
    });
  } catch (err) {
    console.error('Failed to sync industry to HubSpot:', err);
    Sentry.captureException(err);
  }

  // Parse stored data for response
  const industryResponse = JSON.parse(onboarding.industry);
  const useCasesResponse = onboarding.useCases ? JSON.parse(onboarding.useCases) : null;
  const goalsResponse = onboarding.goals ? JSON.parse(onboarding.goals) : null;

  return {
    id: onboarding.id,
    userId: onboarding.userId,
    industry: industryResponse,
    useCases: useCasesResponse,
    goals: goalsResponse,
    completedAt: onboarding.completedAt,
    completed: !!onboarding.completedAt,
  };
};

