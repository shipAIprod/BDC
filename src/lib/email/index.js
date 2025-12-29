import * as EmailController from '../../api/email/email.controller';

export const sendPlanChangeEmail = async ({ subject, user, plan }) => {
  const { id: userId, name: userName, email: email } = user;
  const planName = `[${plan.name}][${plan.location}][${plan.userStatus}][${plan.length}]`;
  const planId = plan.id;
  const body = `Hi Swift support,<br><br>
              User has changed the plan:<br><br>
              User name - ${userName}<br>
              User email - ${email}<br>
              User id - ${userId}<br>
              New plan name - ${planName} <br>
              New plan id - ${planId}<br>
              `;
  await EmailController.sendEmail({
    subject,
    body,
    email: process.env.supportMail
  });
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
