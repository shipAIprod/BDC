import { getCountryCallingCode } from 'libphonenumber-js';
import { Parser as json2csvParser } from 'json2csv';
import { query as queryValidator } from 'express-validator';

import * as controller from '../../controllers/admin/userControls';
import gamify from '../../controllers/gamification';
import getUsers from '../../controllers/user/get';
import Customer from '../../controllers/payment/customer';
import insertNotification from '../../controllers/notification/insert';
import Subscription from '../../controllers/payment/subscription';
import * as userTemplateLib from '../../lib/userTemplates';
import * as appsumoLib from '../../lib/appsumo';
import { hashCode } from '../../lib/utils';
import FeaturesController from '../../controllers/user/feature';
import * as userInfoLib from '../../lib/userInfo';
import * as userSettingsLib from '../../lib/userSettings';
import * as userTemplatesLib from '../../lib/userTemplates';
import * as plansLib from '../../lib/plans';
import BallotError from '../../lib/errors/BallotError';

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

export const getUserByEmail = [
  queryValidator('email').isEmail(),
  async (req, res, next) => {
    try {
      const { email } = req.params;

      const userData = await controller.findUserByEmail(email);
      res.send({ userData });
    } catch (err) {
      next(err);
    }
  },
];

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
  } catch (e) {
    const error = e instanceof BallotError
      ? e
      : new BallotError({ message: e, id: 'GET_ALL_APPSUMO_USERS', statusCode: 500 });
    next(error);
  }
};

const updateEventCode = async (req, res, next) => {
  try {
    const { newEventCode, userId } = req.body;
    if (!newEventCode) return next();

    await controller.updateEventCode(newEventCode, userId);
    next();
  } catch (err) {
    next(err);
  }
};

const updateUserLogo = async (req, res, next) => {
  try {
    const { newLogo, userId } = req.body;
    if (!newLogo) return next();

    if (!newLogo.includes('http')) throw new BallotError({
      id: 'UPDATE_USER_LOGO',
      message: 'Missing "http" in front of the logo URL',
      statusCode: 400
    });

    await controller.updateUserLogo(newLogo, userId);
  } catch (err) {
    next(err);
  }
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
    await userTemplatesLib.removeTemplates(userId, removedTemplateIds);
    await controller.addTemplates(newTemplates, userId);
    next();
  } catch (e) {
    next(e);
  }
};

const deleteStripeCustumerId = async (req, res, next) => {
  try {
    const { userId, resetPaymentData: deleteID } = req.body;

    if (!Number(deleteID)) return next();

    await controller.deleteStripeCustumerId(userId);

    next();
  } catch (err) {
    next(err);
  }
};

const updateExpiryDate = async (req, res, next) => {
  try {
    const { newActivateDate, userId } = req.body;
    if (!newActivateDate || newActivateDate === 'false') return next();

    await userSettingsLib.resetDeactivatingDate(userId);
    await userSettingsLib.setActivatingDate(newActivateDate, userId);

    next();
  } catch (err) {
    next(err);
  }
};

const updateResponses = async (req, res, next) => {
  try {
    const { newResponses, userId } = req.body;
    if (!newResponses) return next();

    await controller.updateResponses(newResponses, userId);
    next();
  } catch (err) {
    next(err);
  }
};

const updatePhoneNumber = async (req, res, next) => {
  try {
    const {
      newNumber: newPhoneNumber,
      phoneSID: newPhoneSID,
      newCountryCode,
      userId
    } = req.body;

    if (!newPhoneSID || !newPhoneNumber) return next();
    const newCountryCodeNumeric = !newCountryCode ? '1' : getCountryCallingCode(newCountryCode);
    const newFullPhoneNumber = !newPhoneNumber ? 0 : +`${newCountryCodeNumeric}${newPhoneNumber}`;

    await controller.updatePhoneNumber({
      newPhoneNumber,
      newFullPhoneNumber,
      newCountryCode,
      newPhoneSID,
      userId
    });

    next();
  } catch (err) {
    next(err);
  }
};

const updateEmail = async (req, res, next) => {
  try {
    const { newEmail, userId } = req.body;

    if (!newEmail) return next();

    await controller.updateEmail(newEmail, userId);
    next();
  } catch (err) {
    next(err);
  }
};

const updateTimeZone = async (req, res, next) => {
  try {
    const { newTimeZone, userId } = req.body;
    if (!newTimeZone) return next();

    await controller.updateTimeZone(newTimeZone, userId);
    next();
  } catch (err) {
    next(err);
  }
};

const updatePlan = async (req, res, next) => {
  try {
    const { userId, newPlan: planId } = req.body;

    if (!planId) return next();

    await controller.updatePlan(planId, userId);

    if (planId > 2 && planId !== 8) {
      await plansLib.updatePollTextReplies(userId);
    }
    const paidPlan = planId != 1 && planId != 8;
    const props = { userId, planId, isChatExpired: false };

    if (paidPlan) {
      props.isPaidUser = 1;
    }
    await userInfoLib.update(props);
    next();
  } catch (err) {
    next(err);
  }
};

const enableGamification = (req, res, next) => {
  const { userId, gamification: canGamify } = req.body;
  if (isNaN(canGamify)) {
    return next();
  }
  gamify.activate(canGamify, userId, (error) => {
    if (error) {
      return next(new BallotError({
        id: 'ENABLE_GAMIFICATION',
        message: error
      }));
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

const removeUserCardInfo = async (req, res, next) => {
  try {
    const { userId, removeCustomerCard } = req.body;
    if (isNaN(removeCustomerCard) || !+removeCustomerCard) return next();

    await Customer.removeCustomerCard(+userId);
    next();
  } catch (error) {
    next(error);
  }
};

const enableTextReply = async (req, res, next) => {
  const { userId, textReplyEnabled } = req.body;
  if (isNaN(textReplyEnabled)) return res.sendStatus(200);

  try {
    await userSettingsLib.enableTextReply(userId, +textReplyEnabled);
    res.sendStatus(200);
  } catch (err) {
    next(err);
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
    next(new BallotError({
      id: 'SET_USER_PROPERTY',
      message: e
    }));
  }
};

export const getVotersInfo = (req, res) => {
  const { userId } = req.query;
  if (!userId) {
    return errorResponse(res, {
      status: 400,
      text: 'Missing info'
    });
  }
  res.status(200).end();
  gamify.getVotersInfo(userId);
};

const fakeSubscription = async (req, res, next) => {
  try {
    const { userId, enable } = req.body;
    if (isNaN(enable) || isNaN(+userId)) {
      return res.status(400).end();
    }
    if (+enable) {
      await userSettingsLib.addFakeSubscription(userId);
    } else {
      await userSettingsLib.removeFakeSubscription(userId);
    }
    res.sendStatus(200);
  } catch (err) {
    next(new BallotError({
      id: 'FAKE_SUBSCRIPTION',
      message: err
    }));
  }
};

const clearSubscription = async (req, res) => {
  const { userId } = req.body;
  if (isNaN(+userId)) {
    return res.status(400).end();
  }
  Subscription.cancelByUserId(userId, (err) => {
    res.status(err ? 500 : 200).end();
  });
};

const updateCTAString = async (req, res, next) => {
  const { ctaString, userId } = req.body;
  if (isNaN(+userId)) {
    return res.status(400).end();
  }

  if (!ctaString) {
    console.log('Skipping updating CTA String');
    return next();
  }

  try {
    await userSettingsLib.updateByUserId({
      userId,
      data: { ctaString }
    });
    next();
  } catch (err) {
    next(new BallotError({
      id: 'UPDATE_CTA',
      message: err
    }));
  }
};

export const notifyUsers = async (req, res) => {
  let { recipients, url, message: text } = req.body;
  try {
    recipients = JSON.parse(recipients);
    if (!Array.isArray(recipients) ||
       !recipients.length ||
       !text ||
       !text.length) {
      return res.status(400).end();
    }
  } catch (e) {
    return res.status(400).end();
  }
  res.status(200).end();

  url = url || '';
  const specialRecipients = ['all', 'enterprise', 'public'];
  let numRecipients = recipients.length;
  let userIds = [];

  const notify = async () => {
    if (--numRecipients > 0) return;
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
      if (specialRecipients.indexOf(recipient) !== -1) {
        userIds = userIds.concat(await getUsers.byType(recipient));
      } else if (recipient.indexOf('@') !== -1) {
        userIds.push(await getUsers.byEmail(recipient));
      }
      notify();
    });
  } catch (e) {
    console.log('Admin Tools: Failed to notifyUsers:', e);
  }
};

export const singleOperation = (req, res) => {
  if (req.params.operation === 'fakeSubscription') {
    return fakeSubscription(req, res);
  } else if (req.params.operation === 'clearSubscription') {
    return clearSubscription(req, res);
  }
  res.status(404).end();
};

export const updateUserData = () => {
  return [
    updateEventCode,
    updateUserLogo,
    updateTemplates,
    deleteStripeCustumerId,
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
