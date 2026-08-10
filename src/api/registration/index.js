import axios from 'axios';
import { getCountryCallingCode } from 'libphonenumber-js';
import { body as checkBody, validationResult } from 'express-validator';

import utils from '../../helpers/utils';
import Tour from '../../controllers/model/tour';
import UserUpdate from '../../controllers/user/update';
import twilioController from '../../controllers/twilio/controller';
import MessagingService from '../../controllers/twilio/messagingService';
import Customer from '../../controllers/payment/customer';
import Subscription from '../../controllers/payment/subscription';
import Feature from '../../controllers/feature';
import BallotError from '../../lib/errors/BallotError';
import handleValidationErrors from '../../lib/handleValidationErrors';
import * as inviteLib from '../../lib/invite';
import * as appsumoLib from '../../lib/appsumo';
import * as userSettingLib from '../../lib/userSettings';
import * as userTemplateLib from '../../lib/userTemplates';
import * as usersLib from '../../lib/users';
import * as planLib from '../../lib/plans';
import * as pollLib from '../../lib/poll';
import * as userTourLib from '../../lib/userTours';
import * as endpointSettingLib from '../../lib/endpointSetting';
import * as viewLib from '../../lib/view';
import * as templateLib from '../../lib/template';
import * as emailLib from '../../lib/email';
import * as responseLimitLib from '../../lib/responseLimit';
import * as chatLib from '../../lib/chat';
import * as chatSettingLib from '../../lib/chatSettings';
import * as hubspotLib from '../../lib/hubspot';
import gamify from '../../controllers/gamification';

const mainMessagingServiceSID = process.env.TWILIO_MESSAGING_SID;

const DDBThroughput = {
  local: 1,
  staging: 7,
  prod: 30,
};

const unsubscribePlan = async (req, res, next) => {
  try {
    await Subscription.cancel(req.user.user_setting.stripeSubscriptionId);
    await gamify.setCanGamify(req.user.id, false);
    await hubspotLib.updateContact(req.user.email, {
      accountStatus: 'Cancelled',
      cancellationDate: Date.now(),
    });
    await userSettingLib.updateByUserId({
      userId: req.user.id,
      data: { cancellationDate: Date.now() },
    });
    res.sendStatus(200);
  } catch (err) {
    next(err);
  }
};

const validateCardParameters = [
  checkBody('planId', 'planId is required and should be a number').isInt(),
  checkBody('email', 'email is required').isEmail(),
  checkBody('paymentMethod', 'paymentMethod is required and should be a string').isString(),
  (req, res, next) => {
    const result = validationResult.withDefaults({
      formatter: (error) => error.msg,
    })(req);

    if (!result.isEmpty()) {
      throw new BallotError({
        id: 'VALIDATE_CARD_PARAMS',
        message: `Missing parameters. ${result.array().join(', ')}`,
        statusCode: 400,
      });
    }
    next();
  },
];

const updateUserCardInfo = async (req, res, next) => {
  const amount = 0;
  try {
    const { planId, email, paymentMethod } = req.body;
    const { customerId, created } = await Customer.getOrCreateCustomerId(
      req.user.id,
      planId,
      amount,
      email,
      paymentMethod,
    );
    if (!customerId) {
      throw new BallotError({
        id: 'UPDATE_CARD_INFO',
        message: 'Error when creating stripe customer',
        statusCode: 400,
      });
    }
    if (created) {
      return res.send({});
    }

    await Customer.updateCustomerCard(req.user.id, planId, amount, customerId, paymentMethod);
    res.send({});
  } catch (err) {
    next(err);
  }
};

const getPhoneNumbers = (req, res) => {
  const areaCode = req.query.areaCode || null;
  const countryCode = req.query.countryCode || 'US';
  twilioController.getPhoneNumbersByAreaCode(areaCode, countryCode, null, (list) => {
    res.send(list);
  });
};

const getGenericCallingCode = ({ countryCode }) => {
  try {
    return getCountryCallingCode(countryCode);
  } catch (err) {
    throw new BallotError({
      message: err,
      id: 'REGISTRATION_GET_GENERIC_CALLING_CODE',
      statusCode: 500,
    });
  }
};

const changePhoneNumber = [
  checkBody('phoneNumber').isString().not().isEmpty(),
  checkBody('countryCode').isString().not().isEmpty(),
  checkBody('test').optional().isBoolean().toBoolean(),
  handleValidationErrors,
  async (req, res, next) => {
    try {
      const {
        body: { phoneNumber, countryCode, test: isTest },
        user: { id: userId, email },
      } = req;

      if (usersLib.isFreeAccount(req.user)) {
        throw new BallotError({
          id: 'FORBIDDEN',
          message: 'Please upgrade your account to use SMS polls',
          statusCode: 403,
        });
      }

      req.body.countryCode = countryCode.toUpperCase();

      const countryCodeNumeric = getGenericCallingCode({ countryCode, phoneNumber });

      const phoneSID = await twilioController.buyPhoneNumber({
        phoneNumber,
        email,
        isTest,
      });

      await MessagingService.addPhoneNumber(mainMessagingServiceSID, phoneSID);

      req.body.phoneNumber = phoneNumber.replace(`+${countryCodeNumeric}`, '');

      await userSettingLib.updateByUserId({
        userId,
        data: {
          phoneSID,
        },
      });

      next();
    } catch (err) {
      next(err);
    }
  },
];

const updateUser = (req, res, next) => {
  if (!req.user || !req.body) {
    return res.sendStatus(400);
  }

  let fields = 0;
  let updateStatus = true;
  const fieldsToChange = {
    accountName: req.body.accountName || null,
    phoneNumber: req.body.phoneNumber || null,
    planId: req.body.planId || null,
    countryCode: req.body.countryCode || null,
  };

  const fieldUpdated = (status) => {
    updateStatus = updateStatus && status;
    if (--fields > 0) return;
    if (updateStatus) {
      res.send({});
    } else {
      next(
        new BallotError({
          id: 'UPDATE_USER',
          message: 'Failed to update user',
          statusCode: 400,
        }),
      );
    }
  };

  const updateField = (user, key, value) => {
    UserUpdate(
      user,
      [key],
      [value],
      () => {
        if (key === 'phoneNumber') {
          responseLimitLib.updatePhoneNumber(user.id, Number(value), fieldsToChange.countryCode);
        }
        fieldUpdated(true);
      },
      (err) => {
        console.log(err);
        fieldUpdated(false);
      },
    );
  };

  for (const key in fieldsToChange) {
    if (!fieldsToChange[key]) continue;
    ++fields;
    updateField(req.user, key, fieldsToChange[key]);
  }
  if (!fields) {
    fieldUpdated(false);
  }
};

const getUniqueAccountName = async (cb) => {
  let accountName = '';
  let user = {};
  while (user) {
    accountName = utils.uuidv4();
    user = await usersLib.getUserByAccountNameAsync(accountName);
  }
  return accountName;
};

const giveInitialAccountName = async (req, res, next) => {
  try {
    const {
      data: { userId },
    } = req;
    const accountName = await getUniqueAccountName();
    await usersLib.updateAccountNameById(userId, accountName);
    req.data.accountName = accountName;
    req.user.accountName = accountName;
    next();
  } catch (err) {
    next(err);
  }
};

const insertUserSettings = async (req, res, next) => {
  try {
    await userSettingLib.create(req.data.userId);
    next();
  } catch (err) {
    next(err);
  }
};

const insertChatSettings = async (req, res, next) => {
  try {
    const {
      data: { accountName },
    } = req;
    const channelId = utils.uuidv4();

    await chatLib.createChannel({
      channelId,
      channelGroup: accountName,
    });
    await chatLib.setChannelMeta({
      name: 'Sample Channel',
      channelId,
      channelGroup: accountName,
    });
    await chatSettingLib.updateSettings({
      accountName,
    });
    next();
  } catch (err) {
    next(err);
  }
};

const insertEndpointSettings = async (req, res, next) => {
  try {
    const { userId } = req.data;
    await endpointSettingLib.create(userId);
    next();
  } catch (err) {
    next(err);
  }
};

const insertDefaultFeatures = async (req, res, next) => {
  try {
    const {
      data: { userId },
    } = req;
    await Feature.addFeaturesForUser({
      group: undefined,
      userId,
    }); // @todo: Feature -> featureLib
    next();
  } catch (err) {
    next(err);
  }
};

const addDefaultView = async (req, res, next) => {
  try {
    const { userId } = req.data;
    await viewLib.create({
      userId,
      type: 'play',
      name: 'poll',
    });
    next();
  } catch (err) {
    next(err);
  }
};

const checkForSpecialCodes = async (req, res, next) => {
  try {
    const {
      body: { appsumoCode: appsumoCodeInBody, inviteCode: inviteCodeInBody },
      query: { appsumoCode: appsumoCodeInQuery, inviteCode: inviteCodeInQuery },
      user: { id: userId },
    } = req;
    const appsumoCode = appsumoCodeInBody || appsumoCodeInQuery;
    const inviteCode = inviteCodeInBody || inviteCodeInQuery;
    if (!appsumoCode && !inviteCode) {
      return next();
    }
    if (appsumoCode) {
      let redeemedCount = 1;
      await appsumoLib.redeemCode({
        userId,
        code: appsumoCode,
      });
      await usersLib.assignSource({
        userId,
        campaign: 'appsumo',
        role: 'admin',
      });
      req.data.adminId = userId;
      req.data.plan = await appsumoLib.getPlanInfo(redeemedCount);
      await inviteLib.setLimit({
        userId,
        limit: req.data.plan.numUsers - 1,
      });
    } else {
      await inviteLib.accept({
        token: inviteCode,
        userId,
      });
      const { userId: adminId } = await inviteLib.getInvite({
        invitedUserId: userId,
        token: inviteCode,
      });
      const adminSource = await usersLib.getSource(adminId);
      await usersLib.assignSource({
        userId,
        campaign: adminSource && adminSource.substring(0, adminSource.indexOf('.')),
        role: 'invitee',
      });
      req.data.adminId = adminId;
      req.data.plan = null;
      if (adminSource.includes('appsumo')) {
        const redeemedCount = await appsumoLib.getRedeemedCodesCount(adminId);
        req.data.plan = await appsumoLib.getPlanInfo(redeemedCount);
      }
    }
    next();
  } catch (err) {
    next(err);
  }
};

const giveInitialPlan = async (req, res, next) => {
  try {
    const {
      data: { userId },
    } = req;
    const plans = await planLib.getPlansByCharacteristics({
      location: 'us',
      userStatus: 's',
      length: 'month',
      mediums: ['web', 'sms', 'twitter'],
    });
    if (!plans || !plans.length) {
      throw new BallotError({
        id: 'GET_INITIAL_PLAN',
        message: 'Failed to get initial plans',
        statusCode: 400,
      });
    }
    const freePlan = plans.find((plan) => plan.name === 'Engage');
    if (!freePlan) {
      throw new BallotError({
        id: 'GET_INITIAL_PLAN_FREE',
        message: 'Failed to find a free initial plan',
        statusCode: 400,
      });
    }

    await usersLib.updatePlanId(userId, freePlan.id);
    req.data.planId = freePlan.id;
    req.data.id = userId;
   
    next();
  } catch (err) {
    next(err);
  }
};

const setDefaultTemplates = async (req, res, next) => {
  try {
    const { userId } = req.data;
    const templates = await templateLib.getAllForUserAssignment();

    await userTemplateLib.bulkCreate(templates.map(({ templateId }) => ({ userId, templateId })));
    next();
  } catch (err) {
    next(err);
  }
};

const setInitialTours = async (req, res, next) => {
  try {
    const tourModel = Tour.get();
    await userTourLib.saveUserTour(req.data.userId, JSON.stringify(tourModel));
    next();
  } catch (err) {
    next(err);
  }
};

const googleRecaptcha = (token) =>
  axios
    .post(
      'https://www.google.com/recaptcha/api/siteverify',
      {},
      {
        params: {
          secret: process.env.GRECAPTCHA_SECRET_KEY,
          response: token,
        },
      },
    )
    .then(({ data }) => data);

const isRecaptchaSkipped = () =>
  process.env.SKIP_RECAPTCHA === 'true' || process.env.NODE_ENV === 'local';

const reCaptchaVerify = async (req, res, next) => {
  if (isRecaptchaSkipped()) {
    return next();
  }
  const { extra } = req.body;
  try {
    if (!extra || !extra.recaptchaToken) {
      throw new BallotError({
        id: 'CAPTCHA_VERIFY',
        message: 'Missing recaptchaToken',
        statusCode: 400,
      });
    }
    const { success, action, score } = await googleRecaptcha(extra.recaptchaToken);
    if (!success || action !== 'signup' || score < 0.3) {
      // @todo: increase in future or migrate to another service
      throw new BallotError({
        id: 'CAPTCHA_VERIFY',
        message: 'Possible BOT/FAKE request',
        statusCode: 400,
      });
    }
    next();
  } catch (err) {
    next(err);
  }
};

const processTextReplyUpdates = async (polls) => {
  const maxRequests = DDBThroughput[process.env.NODE_ENV];
  let numRequests = 0;
  while (numRequests < maxRequests && polls.length) {
    const poll = polls.shift();
    await pollLib.update.updateTextReply({
      pollId: poll.id,
      textReply: poll.poll_setting.textReply,
    });
    numRequests++;
  }
  polls.length &&
    setTimeout(async () => {
      await processTextReplyUpdates(polls);
    }, 1000);
};

export default {
  unsubscribePlan,
  getPhoneNumbers,
  reCaptchaVerify,
  checkForSpecialCodes,
  changePhoneNumber,
  insertUserSettings,
  insertChatSettings,
  insertEndpointSettings,
  insertDefaultFeatures,
  addDefaultView,
  giveInitialAccountName,
  setDefaultTemplates,
  setInitialTours,
  updateUser,
  updateUserCardInfo,
  giveInitialPlan,
  validateCardParameters,
};
