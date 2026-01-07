import * as EmailController from '../../api/email/email.controller';

/**
 * Format intended usage for email display
 * @param {Array} useCases - Array of use case objects with id and label
 * @returns {String} Formatted HTML list
 */
const formatIntendedUsage = (useCases) => {
  if (!useCases || !Array.isArray(useCases) || useCases.length === 0) {
    return '';
  }
  return useCases
    .map(usage => {
      const label = usage.label || usage.id || usage;
      return `<li>${label}</li>`;
    })
    .join('');
};

/**
 * Format goals for email display
 * @param {Array} goals - Array of goal objects with id and label
 * @returns {String} Formatted HTML list
 */
const formatGoals = (goals) => {
  if (!goals || !Array.isArray(goals) || goals.length === 0) {
    return '';
  }
  return goals
    .map(goal => {
      const label = goal.label || goal.id || goal;
      return `<li>${label}</li>`;
    })
    .join('');
};

/**
 * Extract industry label from onboarding data
 * @param {Object} industry - Industry object with id and label
 * @returns {String} Industry label
 */
const extractIndustryLabel = (industry) => {
  if (!industry) {
    return 'N/A';
  }
  if (industry.label) {
    return industry.label;
  }
  if (industry.id) {
    return industry.id;
  }
  return industry;
};

/**
 * Send plan change email - supports both simple and detailed formats
 * @param {Object} params - Parameters object
 * @param {String} params.subject - Email subject
 * @param {Object} params.user - User object
 * @param {Object} params.plan - Plan object (new plan)
 * @param {Object} params.previousPlan - Previous plan object (optional, for detailed format)
 * @param {String} params.planStartDate - Plan start date (optional, for detailed format)
 * @param {String} params.planExpiryDate - Plan expiry date (optional, for detailed format)
 * @param {Object} params.onboardingData - Onboarding data with industry, useCases, goals (optional, for detailed format)
 */
export const sendPlanChangeEmail = async ({ subject, user, plan, previousPlan, planStartDate, planExpiryDate, onboardingData }) => {
  try {
    // If we have all the data for detailed format, use it
    const useDetailedFormat = previousPlan !== undefined && planStartDate && planExpiryDate;

    let body;
    let emailTo;

    if (useDetailedFormat) {
      // Detailed format for plan updates
      const intendedUsageText = formatIntendedUsage(onboardingData && onboardingData.useCases);
      const goalsText = formatGoals(onboardingData && onboardingData.goals);
      const industryLabel = extractIndustryLabel(onboardingData && onboardingData.industry);

      const previousPlanName = previousPlan ? (previousPlan.name || 'N/A') : 'N/A';
      const newPlanDisplayName = plan.displayName ? ` (${plan.displayName})` : '';

      body = `
        <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;">
          <p>Hi Engage Support,</p>
          <p>A user has changed the plan</p>

          <h3 style="color: #000000; font-size: 18px; font-weight: bold; margin-top: 20px; margin-bottom: 10px;">
            User Details:
          </h3>
          <p style="margin: 5px 0;">
            <strong>Name:</strong> ${user.name}<br>
            <strong>Email:</strong> ${user.email}<br>
            <strong>User ID:</strong> ${user.id}
          </p>

          <h3 style="color: #000000; font-size: 18px; font-weight: bold; margin-top: 20px; margin-bottom: 10px;">
            Plan Information:
          </h3>
          <p style="margin: 5px 0;">
            <strong>Previous Plan Name:</strong> ${previousPlanName}<br>
            <strong>New Plan Name:</strong> ${plan.name}${newPlanDisplayName}<br>
            <strong>New Plan ID:</strong> ${plan.id}<br>
            <strong>Start Date:</strong> ${planStartDate}<br>
            <strong>Expiration Date:</strong> ${planExpiryDate}
          </p>

          <h3 style="color: #000000; font-size: 18px; font-weight: bold; margin-top: 20px; margin-bottom: 10px;">
            User Information:
          </h3>
          <p style="margin: 5px 0;">
            <strong>Industry:</strong> ${industryLabel}<br>
            <strong>Intended Usage:</strong><br>
            ${intendedUsageText ? `<ul style="margin: 5px 0; padding-left: 20px;">${intendedUsageText}</ul>` : '(not answered)'}<br>
            <strong>Goals:</strong><br>
            ${goalsText ? `<ul style="margin: 5px 0; padding-left: 20px;">${goalsText}</ul>` : '(not answered)'}
          </p>
        </div>
      `;
      emailTo = process.env.INFO_EMAIL;
      subject = subject || 'Digital Joy Engage – User Updated Plan';
    } else {
      // Simple format (backward compatible)
      const { id: userId, name: userName, email: email } = user;
      const planName = `[${plan.name}][${plan.location}][${plan.userStatus}][${plan.length}]`;
      const planId = plan.id;
      body = `Hi Swift support,<br><br>
                  User has changed the plan:<br><br>
                  User name - ${userName}<br>
                  User email - ${email}<br>
                  User id - ${userId}<br>
                  New plan name - ${planName} <br>
                  New plan id - ${planId}<br>
                  `;
      emailTo = process.env.INFO_EMAIL;
    }

    await EmailController.sendEmail({
      subject,
      body,
      email: emailTo
    });
  } catch (err) {
    // Log error but don't throw - email failure shouldn't break the process
    console.error('Failed to send plan change email:', err);
  }
};

/**
 * Send internal notification email when user completes onboarding
 * @param {Object} params - Parameters object
 * @param {Object} params.user - User object
 * @param {Object} params.plan - Plan object
 * @param {String} params.planStartDate - Plan start date
 * @param {String} params.planExpiryDate - Plan expiry date
 * @param {Object} params.onboardingData - Onboarding data with industry, useCases, goals
 */
export const sendOnboardingNotificationEmail = async ({ user, plan, planStartDate, planExpiryDate, onboardingData }) => {
  try {

        // Format intended usage (multi-select, optional)
        // onboardingData.useCases is now an array of {id, label} objects
        let intendedUsageText = '';
        if (onboardingData.useCases && Array.isArray(onboardingData.useCases) && onboardingData.useCases.length > 0) {
          intendedUsageText = onboardingData.useCases
            .map(usage => {
              const label = usage.label || usage.id || usage;
              return `<li>${label}</li>`;
            })
            .join('');
        }

        // Format goals (multi-select, optional)
        // onboardingData.goals is now an array of {id, label} objects
        let goalsText = '';
        if (onboardingData.goals && Array.isArray(onboardingData.goals) && onboardingData.goals.length > 0) {
          goalsText = onboardingData.goals
            .map(goal => {
              const label = goal.label || goal.id || goal;
              return `<li>${label}</li>`;
            })
            .join('');
        }

        // Extract industry label (industry is now {id, label} object)
        const industryLabel = onboardingData.industry && onboardingData.industry.label
          ? onboardingData.industry.label
          : (onboardingData.industry && onboardingData.industry.id
            ? onboardingData.industry.id
            : (onboardingData.industry || 'N/A'));

    // Build email body according to requirements
    const body = `
      <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;">
        <p>Hi Engage Support,</p>
        <p>A new user has created an account on Digital Joy Engage.</p>

        <h3 style="color: #000000; font-size: 18px; font-weight: bold; margin-top: 20px; margin-bottom: 10px;">
          User Details:
        </h3>
        <p style="margin: 5px 0;">
          <strong>Name:</strong> ${user.name}<br>
          <strong>Email:</strong> ${user.email}<br>
          <strong>User ID:</strong> ${user.id}
        </p>

        <h3 style="color: #000000; font-size: 18px; font-weight: bold; margin-top: 20px; margin-bottom: 10px;">
          Plan Information:
        </h3>
        <p style="margin: 5px 0;">
          <strong>Plan Name:</strong> ${plan.name}${plan.displayName ? ` (${plan.displayName})` : ''}<br>
          <strong>Plan ID:</strong> ${plan.id}<br>
          <strong>Start Date:</strong> ${planStartDate}<br>
          <strong>Expiration Date:</strong> ${planExpiryDate}
        </p>

        <h3 style="color: #000000; font-size: 18px; font-weight: bold; margin-top: 20px; margin-bottom: 10px;">
          User Information:
        </h3>
        <p style="margin: 5px 0;">
          <strong>Industry:</strong> ${industryLabel}<br>
          <strong>Intended Usage:</strong><br>
          ${intendedUsageText ? `<ul style="margin: 5px 0; padding-left: 20px;">${intendedUsageText}</ul>` : '(not answered)'}<br>
          <strong>Goals:</strong><br>
          ${goalsText ? `<ul style="margin: 5px 0; padding-left: 20px;">${goalsText}</ul>` : '(not answered)'}
        </p>
      </div>
    `;

    // Send email
    await EmailController.sendEmail({
      subject: 'Digital Joy Engage – New User Registered',
      body,
      email: process.env.INFO_EMAIL,
    });
  } catch (err) {
    // Log error but don't throw - email failure shouldn't break onboarding
    console.error('Failed to send onboarding notification email:', err);
  }
};
