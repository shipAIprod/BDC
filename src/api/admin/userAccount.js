import * as controller from '../../controllers/admin/userControls';
import gamify from '../../controllers/gamification';
import getUsers from '../../controllers/user/get';
import Customer from '../../controllers/payment/customer';
import insertNotification from '../../controllers/notification/insert';
import Subscription from '../../controllers/payment/subscription';
import { getCountryCallingCode } from 'libphonenumber-js';
import userSettings from '../../controllers/user/settings';
import * as userSettingsLib from '../../lib/userSettings';
import registrationController from '../registration/controller';
import * as userTemplateLib from '../../lib/userTemplates';
import * as appsumoLib from '../../lib/appsumo';
import { hashCode } from '../../lib/utils';
import FeaturesController from '../../controllers/user/feature';
import * as userInfoLib from '../../lib/userInfo';
import BallotError from '../../lib/errors/BallotError';
import json2csv from 'json2csv';
const json2csvParser = json2csv.Parser;

export const errorResponse = (res, {status, text}) => {
  status = status || 400;
  text = text || 'error';
  res.status(status).json({
    error: text,
  });
};

export const getSearchPage = (req, res) => {
  res.render('admin-dashboard/index', {
    basePath: process.env.API_ROOT,
    baseGWPath: process.env.AWS_API_GW_CTRL_API_URL,
    redirectPath: process.env.SERVER_ORIGIN,
    versionSuffix: `?v=${hashCode(process.env.RELEASE_DATE)}`,
  });
};

export const getMigrationPage = (req, res) =>
  res.render('admin-dashboard/migrations', {
    basePath: process.env.API_ROOT,
    redirectPath: process.env.SERVER_ORIGIN
  });

export const getUserByEmail = (req, res) => {
  if (!req.query.email) {
    return errorResponse(res, { status: 400, text: "No Email" });
  }
  let email = req.query.email;
  let userData = controller.findUserByEmail(email, (error, userData) => {
    if (error) {
      return errorResponse(res, error);
    }
    res.send({
      userData
    });
  });
};

export const getAllAppSumoUsers = async (req, res, next) => {
  try {
    const users = await appsumoLib.getAll();
    const fields = ['name', 'email', 'date_created'];
    const parser = new json2csvParser({ fields });
    const csv = parser.parse(
      users.map(({ dataValues: { name, email, date_created } }) =>
        ({
          name,
          email,
          date_created
        })
      )
    );
    res.send(Buffer.from(csv));
  } catch(e) {
    throw e instanceof BallotError ? e : new BallotError({ message: e, id: 'GET_ALL_APPSUMO_USERS', statusCode: 500 });
  }
};

const updateEventCode = (req, res, next) => {
  const { newEventCode, userId } = req.body;
  if (!newEventCode) {
    console.log("Skipping update event code");
    next();
    return;
  }
  controller.updateEventCode(newEventCode, userId, (error) => {
    if (error) {
      return errorResponse(res, error);
    }
    next();
  });
};

const updateUserLogo = (req, res, next) => {
  let newLogo = req.body.newLogo;
  if (!newLogo) {
    console.log("Skipping updating logo");
    next();
    return;
  }
  if (newLogo.indexOf('http') === -1) {
    return errorResponse(res, { status: 400, text: 'Missing "http" in front of the logo URL' });
  }
  let userId = req.body.userId;
  controller.updateUserLogo(newLogo, userId, (error) => {
    if (error) {
      return errorResponse(res, error);
    }
    next();
  });
};

const updateTemplates = async (req, res, next) => {
  try {
    const { userId, newTemplates } = req.body;
    if (!(newTemplates instanceof Array)) {
      return next();
    }
    const userTemplateIds = await userTemplateLib.getUserTemplateIds(userId);
    const removedTemplateIds = userTemplateIds.filter((id) => {
      const index = newTemplates.indexOf(id);
      if (index !== -1) {
        newTemplates.splice(index, 1);
        return false;
      }
      return true;
    });
    await controller.removeTemplates(userId, removedTemplateIds);
    await controller.addTemplates(newTemplates, userId);
    next();
  } catch (e) {
    next(e);
  }
};

const deleteStripeCustId = (req, res, next) => {
  let deleteID = req.body.resetPaymentData;
  if (!Number(deleteID)) {
    console.log("Skipping deleting stripe id");
    next();
    return;
  }
  let userId = req.body.userId;
  let result = controller.deleteStripeCustId(userId, (error) => {
    if (error) {
      return errorResponse(res, error);
    }
    next();
  });
};

const updateExpiryDate = async (req, res, next) => {
  let newActivateDate = req.body.newActivateDate;
  if (!newActivateDate || newActivateDate === 'false') {
    console.log("Skipping changing expiry date");
    next();
    return;
  }
  let userId = req.body.userId;
  await userSettings.resetDeactivatingDate(userId);
  controller.updateActivatingDate(newActivateDate, userId, (error) => {
    if (error) {
      return errorResponse(res, error);
    }
    next();
  });
};

const updateResponses = (req, res, next) => {
  let newResponses = req.body.newResponses;
  if (!newResponses) {
    console.log("Skipping updating responses");
    next();
    return;
  }
  let userId = req.body.userId;
  controller.updateResponses(newResponses, userId, (error) => {
    if (error) {
      return errorResponse(res, error);
    }
    next();
  });
};

const updatePhoneNumber = (req, res, next) => {
  let newPhoneNumber = req.body.newNumber;
  let newPhoneSID = req.body.phoneSID;
  let newCountryCode = req.body.newCountryCode;
  let userId = req.body.userId;
  if (!newPhoneSID || !newPhoneNumber) {
    console.log("Skipping updating phone number");
    next();
    return;
  }
  const newCountryCodeNumeric = !newCountryCode ? '1' : getCountryCallingCode(newCountryCode);
  const newFullPhoneNumber = !newPhoneNumber ? 0 : +`${newCountryCodeNumeric}${newPhoneNumber}`;

  controller.updatePhoneNumber({
    newPhoneNumber,
    newFullPhoneNumber,
    newCountryCode,
    newPhoneSID,
    userId
  }, (error) => {
    if (error) {
      return errorResponse(res, error);
    }
    next();
  });
};

const updateEmail = (req, res, next) => {
  let newEmail = req.body.newEmail;
  let userId = req.body.userId;
  if (!newEmail) {
    console.log("Skipping updating email");
    next();
    return;
  }
  controller.updateEmail(newEmail, userId, (error) => {
    if (error) {
      return errorResponse(res, error);
    }
    next();
  });
};

const updateTimeZone = (req, res, next) => {
  let newTimeZone = req.body.newTimeZone;
  let userId = req.body.userId;
  if (!newTimeZone) {
    console.log('Skipping time zone');
    return next();
  }
  controller.updateTimeZone(newTimeZone, userId, (error) => {
    if (error) {
      return errorResponse(res, error);
    }
    next();
  });
};

const updatePlan = (req, res, next) => {
  let userId = req.body.userId;
  let planId = req.body.newPlan;
  if (!planId) {
    console.log('Skipping update plan');
    return next();
  }
  controller.updatePlan(planId, userId, async (error) => {
    if (error) {
      return errorResponse(res, error);
    }
    if (planId > 2 && planId !== 8) {
      await registrationController.updatePollTextReplies(userId);
    }
    await userInfoLib.update({ userId, planId });
    next();
  });
};

const enableGamification = (req, res, next) => {
  const userId = req.body.userId;
  const canGamify = +req.body.gamification;
  if (isNaN(canGamify)) {
    console.log('Skipping enable gamification');
    return next();
  }
  gamify.activate(canGamify, userId, (error) => {
    if (error) {
      return errorResponse(res, error);
    }
    next();
  });
};

/** @type {import('express').RequestHandler} */
const enableRecaptcha = async (req, res, next) => {
  try {
    const { userId } = req.body;
    const captchaEnabled = +req.body.captchaEnabled;

    if (isNaN(captchaEnabled)) {
      console.log('Skipping update captchaEnabled');
      return next();
    }

    await Promise.all([
      userInfoLib.update({ userId, captchaEnabled }),
      userSettingsLib.updateByUserId({
        userId,
        data: {
          captchaEnabled: Boolean(captchaEnabled)
        }
      })
    ]);

    next();
  } catch (err) {
    next(err);
  }
};

const removeUserCardInfo = (req, res, next) => {
  try {
    const { userId, removeCustomerCard } = req.body;
    if (isNaN(removeCustomerCard) || !+removeCustomerCard) {
      console.log('Skipping remove user card info');
      return next();
    }

    Customer.removeCustomerCard(+userId, (error) =>
      error ? console.log(`Failed removeCustomerCard for userId (${userId})`, error) ||
        errorResponse(res, error) : next()
    );
  } catch (error) {
    next(error);
  }
};

const enableTextReply = async (req, res) => {
  const { userId, textReplyEnabled } = req.body;
  if(isNaN(textReplyEnabled)) {
    console.log('Skipping text reply enable');
    return res.status(200).end();
  }
  try {
    await userSettings.enableTextReply(userId, +textReplyEnabled);
    res.status(200).end();
  } catch(e) {
    console.log('Failed to enableTextReply', e);
    res.status(500).end();
  }
};

const setUserProperty = async (req, res, next) => {
  try {
    // for now only chatEnabled is supported
    const SET_PROPERTY_ALLOWED_KEYS = Object.freeze([
      'chat'
    ]);
    const {
      userFeatures,
      userId
    } = req.body;
    await Promise.all(
      Object.keys(userFeatures).map((propertyName) =>
        FeaturesController.setProperty({
          propertyName,
          key: 'enabled',
          value: !!(+userFeatures[propertyName]),
          userId,
          allowedProperties: SET_PROPERTY_ALLOWED_KEYS
        })
      )
    );
    next();
  } catch (e) {
    next(e);
  }
}

export const getVotersInfo = (req, res) => {
  const userId = req.query.userId;
  if(!userId) {
    return errorResponse(res, {
      status: 400,
      text: 'Missing info'
    });
  }
  res.status(200).end();
  gamify.getVotersInfo(userId);
};

const fakeSubscription = async (req, res) => {
  const { userId, enable } = req.body;
  if(isNaN(enable) || isNaN(+userId)) {
    return res.status(400).end();
  }
  if(+enable) {
    await controller.addFakeSubscription(userId);
  } else {
    await controller.removeFakeSubscription(userId);
  }
  res.status(200).end();
};

const clearSubscription = async (req, res) => {
  const { userId } = req.body;
  if(isNaN(+userId)) {
    return res.status(400).end();
  }
  Subscription.cancelByUserId(userId, (err) => {
    res.status(err ? 500 : 200).end();
  });
};

const updateCTAString = async (req, res, next) => {
  const { ctaString, userId } = req.body;
  if(isNaN(+userId)) {
    return res.status(400).end();
  }

  if (!ctaString) {
    console.log("Skipping updating CTA String");
    return next();
  }

  try {
    await controller.updateCTAString(ctaString, userId);
    next();
  } catch (err) {
    console.log('Error when changing CTA String', err);
    return res.status(500).json('Error when changing CTA String');
  }
};

export const notifyUsers = async (req, res) => {
  let { recipients, url, message: text } = req.body;
  try {
    recipients = JSON.parse(recipients);
    if(!Array.isArray(recipients) ||
       !recipients.length ||
       !text ||
       !text.length) {
      return res.status(400).end();
    }
  } catch(e) {
    return res.status(400).end();
  }
  res.status(200).end();

  url = url || '';
  const specialRecipients = ['all', 'enterprise', 'public'];
  let numRecipients = recipients.length;
  let userIds = [];

  const notify = async () => {
    if(--numRecipients > 0) return;
    userIds = userIds.filter((value, index, self) =>
      self.indexOf(value) === index
    );
    userIds.length && await insertNotification.new({
      text,
      url,
      userIds
    });
  };
  try {
    recipients.map(async (recipient) => {
      if(specialRecipients.indexOf(recipient) !== -1) {
        userIds = userIds.concat(await getUsers.byType(recipient));
      } else if(recipient.indexOf('@') !== -1) {
        userIds.push(await getUsers.byEmail(recipient));
      }
      notify();
    });
  } catch(e) {
    console.log('Admin Tools: Failed to notifyUsers:', e);
  }
};

export const singleOperation = (req, res) => {
  if(req.params.operation === 'fakeSubscription') {
    return fakeSubscription(req, res);
  } else if(req.params.operation === 'clearSubscription') {
    return clearSubscription(req, res);
  }
  res.status(404).end();
};

export const updateUserData = () => {
  return [
    updateEventCode,
    updateUserLogo,
    updateTemplates,
    deleteStripeCustId,
    updateExpiryDate,
    updateResponses,
    updatePhoneNumber,
    updateEmail,
    updateTimeZone,
    updatePlan,
    updateCTAString,
    enableGamification,
    enableRecaptcha,
    removeUserCardInfo,
    setUserProperty,
    enableTextReply
  ];
};
