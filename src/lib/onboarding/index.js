import * as hubspotLib from '../hubspot';
import BallotError from '../errors/BallotError';

/**
 * Calculate plan expiry date based on plan length and activating date
 * @param {Object} plan - Plan object with length property
 * @param {Date} activatingDate - Plan activation date
 * @returns {Date} Expiry date
 */
const calculatePlanExpiryDate = (plan, activatingDate) => {
  const expiryDate = new Date(activatingDate);
  if (plan.length === 'year') {
    expiryDate.setFullYear(expiryDate.getFullYear() + 1);
  } else if (plan.length === 'month') {
    expiryDate.setMonth(expiryDate.getMonth() + 1);
  } else {
    // Default to 30 days if length is not specified
    expiryDate.setDate(expiryDate.getDate() + 30);
  }
  return expiryDate;
};

/**
 * Get user data needed for onboarding notification email
 * @param {Object} plan - Plan object
 * @param {Object} userSettings - User settings object
 * @returns {Promise<Object>} Object with planStartDate, planExpiryDate
 */
export const getPlanDataForEmail = async (plan, userSettings) => {
  try {
    // Calculate plan start date
    const activatingDate = userSettings && userSettings.activatingDate
      ? new Date(userSettings.activatingDate)
      : new Date();
    
    const planStartDate = activatingDate.toISOString().split('T')[0];
    const planExpiryDate = calculatePlanExpiryDate(plan, activatingDate);

    return {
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

/**
 * Create HubSpot customer
 * Creates HubSpot customer with onboarding information
 * @param {Object} params - Parameters object
 * @param {Object} params.user - User object
 * @param {Object} params.plan - Plan object
 * @param {Object} params.userSettings - User settings object
 * @returns {Promise<Object>} Created HubSpot contact
 */
export const createHubSpotCustomer = async ({ user, plan, userSettings }) => {
  const activatingDate = userSettings && userSettings.activatingDate
    ? new Date(userSettings.activatingDate)
    : new Date();

  const expiryDate = calculatePlanExpiryDate(plan, activatingDate);
  const expiresAt = expiryDate.getTime();
  const signupAt = user.createdAt || user.date_created || activatingDate;

  const contact = await hubspotLib.createCustomer({
    name: user.name,
    email: user.email,
    plan: plan.name,
    createdAt: signupAt,
    expiresAt,
  });

  return contact;
};

/**
 * Find an existing HubSpot contact by email, or create one if none exists.
 * Never creates a second contact for the same email.
 */
export const getOrCreateHubSpotCustomer = async ({ user, plan, userSettings }) => {
  try {
    const existing = await hubspotLib.findContactByEmail(user.email);
    if (existing) {
      return existing;
    }

    return await createHubSpotCustomer({ user, plan, userSettings });
  } catch (err) {
    const status = err && (err.code || err.statusCode);
    if (status === 409) {
      console.log('[getOrCreateHubSpotCustomer] Conflict (409), contact may already exist - searching');
      try {
        return await hubspotLib.findContactByEmail(user.email);
      } catch (findErr) {
        console.error('[getOrCreateHubSpotCustomer] Failed to find existing contact:', findErr);
      }
    } else {
      console.error('[getOrCreateHubSpotCustomer] Failed to get or create customer:', err);
    }

    return null;
  }
};

