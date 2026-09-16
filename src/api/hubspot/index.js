import * as hubspotLib from '../../lib/hubspot';
import * as userSettingsLib from '../../lib/userSettings';

/**
 * Do not attach this to registration /createUser.
 * Welcome Onboarding emails enroll from onboarding completion (Get Started), not signup.
 * @type {import('express').RequestHandler}
 */
export const createHubspotContact = async (req, res, next) => {
  try {
    const { name, email } = req.body;
    const userSettings = await userSettingsLib.findByUserId(req.data.userId);

    await hubspotLib.createCustomer({
      name,
      email,
      plan: 'Engage',
      createdAt: userSettings.activatingDate,
      expiresAt: new Date(new Date(userSettings.activatingDate).getTime() + 30 * 24 * 60 * 60 * 1000).getTime(),
    });
    next();
  } catch (err) {
    console.error('Failed to create customer in hubspot', err);
    next();
  }
};
