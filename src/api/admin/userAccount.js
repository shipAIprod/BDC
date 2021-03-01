import * as controller from '../../controllers/admin/userControls';
import gamify from '../../controllers/gamification';
import getUsers from '../../controllers/user/get';
import Customer from '../../controllers/payment/customer';
import insertNotification from '../../controllers/notification/insert';
import Subscription from '../../controllers/payment/subscription';
import { getCountryCallingCode } from 'libphonenumber-js';
import userSettings from '../../controllers/user/settings';
import registrationApi from '../registration';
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

export const getUserByEmail = (req, res, next) => {
  const { email } = req.query;
  if (!email) {
    return next(new BallotError({
      id: 'NO_EMAIL',
      message: 'No Email',
      statusCode: 400
    }));
  }

  controller.findUserByEmail(email, (error, userData) => {
    if (error) {
      return next(new BallotError({ message: error }));
    }
    res.send({ userData });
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
  } catch (e) {
    const error = e instanceof BallotError
      ? e
      : new BallotError({ message: e, id: 'GET_ALL_APPSUMO_USERS', statusCode: 500 });
    next(error);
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
      return next(new BallotError({
        id: 'UPDATE_EVENT_CODE',
        message: error
      }));
    }
    next();
  });
};

const updateUserLogo = (req, res, next) => {
  const { newLogo, userId } = req.body;
  if (!newLogo) {
    console.log('Skipping updating logo');
    return next();
  }
  if (!newLogo.includes('http')) {
    return next(new BallotError({
      id: 'UPDATE_USER_LOGO',
      message: 'Missing "http" in front of the logo URL',
      statusCode: 400
    }));
  }
  
  controller.updateUserLogo(newLogo, userId, (error) => {
    if (error) {
      return next(new BallotError({
        id: 'UPDATE_USER_LOGO',
        message: error
      }));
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
  const { userId, resetPaymentData: deleteID } = req.body;

  if (!Number(deleteID)) {
    console.log('Skipping deleting stripe id');
    return next();
  }
  
  controller.deleteStripeCustId(userId, (error) => {
    if (error) {
      return next(new BallotError({
        id: 'DELETE_PAYMENT_DATA',
        message: error
      }));
    }
    next();
  });
};

const updateExpiryDate = async (req, res, next) => {
  const { newActivateDate, userId } = req.body;
  if (!newActivateDate || newActivateDate === 'false') {
    console.log('Skipping changing expiry date');
    return next();
  }

  await userSettings.resetDeactivatingDate(userId);
  controller.updateActivatingDate(newActivateDate, userId, (error) => {
    if (error) {
      return next(new BallotError({
        id: 'UPDATE_EXPIRY_DATE',
        message: error
      }));
    }
    next();
  });
};

const updateResponses = (req, res, next) => {
  const { newResponses, userId } = req.body;
  if (!newResponses) {
    console.log('Skipping updating responses');
    return next();
  }

  controller.updateResponses(newResponses, userId, (error) => {
    if (error) {
      return next(new BallotError({
        id: 'UPDATE_RESPONSES',
        message: error
      }));
    }
    next();
  });
};

const updatePhoneNumber = (req, res, next) => {
  const {
    newNumber: newPhoneNumber,
    phoneSID: newPhoneSID,
    newCountryCode,
    userId
  } = req.body;

  if (!newPhoneSID || !newPhoneNumber) {
    console.log('Skipping updating phone number');
    return next();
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
      return next(new BallotError({
        id: 'UPDATE_PHONE_NUMBER',
        message: error
      }));
    }
    next();
  });
};

const updateEmail = (req, res, next) => {
  const { newEmail, userId } = req.body;

  if (!newEmail) {
    console.log('Skipping updating email');
    return next();
  }
  controller.updateEmail(newEmail, userId, (error) => {
    if (error) {
      return next(new BallotError({
        id: 'UPDATE_EMAIL',
        message: error
      }));
    }
    next();
  });
};

const updateTimeZone = (req, res, next) => {
  const { newTimeZone, userId } = req.body;
  if (!newTimeZone) {
    console.log('Skipping time zone');
    return next();
  }
  controller.updateTimeZone(newTimeZone, userId, (error) => {
    if (error) {
      return next(new BallotError({
        id: 'UPDATE_TIMEZONE',
        message: error
      }));
    }
    next();
  });
};

const updatePlan = (req, res, next) => {
  const { userId, newPlan: planId } = req.body;

  if (!planId) {
    console.log('Skipping update plan');
    return next();
  }
  controller.updatePlan(planId, userId, async (error) => {
    if (error) {
      return next(new BallotError({
        id: 'UPDATE_PLAN',
        message: error
      }));
    }
    if (planId > 2 && planId !== 8) {
      await registrationApi.updatePollTextReplies(userId);
    }
    await userInfoLib.update({ userId, planId });
    next();
  });
};

const enableGamification = (req, res, next) => {
  const { userId, gamification: canGamify } = req.body;
  if (isNaN(canGamify)) {
    console.log('Skipping enable gamification');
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

const enableTextReply = async (req, res, next) => {
  const { userId, textReplyEnabled } = req.body;
  if (isNaN(textReplyEnabled)) {
    console.log('Skipping text reply enable');
    return res.status(200).end();
  }
  try {
    await userSettings.enableTextReply(userId, +textReplyEnabled);
    res.status(200).end();
  } catch (e) {
    next(new BallotError({
      id: 'ENABLE_REPLY_TEXT',
      message: e
    }));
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
  const userId = req.query.userId;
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
      await controller.addFakeSubscription(userId);
    } else {
      await controller.removeFakeSubscription(userId);
    }
    res.status(200).end();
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
    await controller.updateCTAString(ctaString, userId);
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
    removeUserCardInfo,
    setUserProperty,
    enableTextReply
  ];
};
