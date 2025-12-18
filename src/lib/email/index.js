import * as EmailController from '../../api/email/email.controller';
import * as onboardingLib from '../onboarding';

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
 * @param {Number} userId - User ID
 * @param {Object} onboardingData - Onboarding data with industry, useCases, goals
 */
export const sendOnboardingNotificationEmail = async (userId, onboardingData) => {
  try {
    // Get user data with plan and dates
    const { user, plan, planStartDate, planExpiryDate } = await onboardingLib.getUserDataForEmail(userId);

    // Format intended usage (multi-select, optional)
    // Format: <li>usage1</li><li>usage2</li>
    let intendedUsageText = '';
    if (onboardingData.useCases && Array.isArray(onboardingData.useCases) && onboardingData.useCases.length > 0) {
      intendedUsageText = onboardingData.useCases
        .map(usage => `<li>${usage}</li>`)
        .join('');
    }

    // Format goals (multi-select, optional)
    // Format: <li>goal1</li><li>goal2</li>
    let goalsText = '';
    if (onboardingData.goals && Array.isArray(onboardingData.goals) && onboardingData.goals.length > 0) {
      goalsText = onboardingData.goals
        .map(goal => `<li>${goal}</li>`)
        .join('');
    }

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
          <strong>Plan Name:</strong> ${plan.name}<br>
          <strong>Plan ID:</strong> ${plan.id}<br>
          <strong>Start Date:</strong> ${planStartDate}<br>
          <strong>Expiration Date:</strong> ${planExpiryDate}
        </p>
        
        <h3 style="color: #000000; font-size: 18px; font-weight: bold; margin-top: 20px; margin-bottom: 10px;">
          User Information:
        </h3>
        <p style="margin: 5px 0;">
          <strong>Industry:</strong> ${onboardingData.industry || 'N/A'}<br>
          <strong>Intended Usage:</strong><br>
          ${intendedUsageText ? `<ul style="margin: 5px 0; padding-left: 20px;">${intendedUsageText}</ul>` : '(not answered)'}<br><br>
          <strong>Goals:</strong><br>
          ${goalsText ? `<ul style="margin: 5px 0; padding-left: 20px;">${goalsText}</ul>` : '(not answered)'}
        </p>
      </div>
    `;
    console.log(process.env.supportMail);
    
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