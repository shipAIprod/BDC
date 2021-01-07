import request from 'request-promise-native';
import { getCountryCallingCode } from 'libphonenumber-js';
import { body as checkBody, validationResult } from 'express-validator';
import track from '../../lib/providers/tracking';

import User from '../../models/user';
import UserSettings from '../../models/user_settings';
import userSettings from '../../controllers/user/settings';
import userEventCode from '../../controllers/user/eventCode';
import utils from '../../helpers/utils';
import UserTour from '../../models/user_tour';
import endpointSetting from '../../models/endpoint_setting';
import View from '../../models/view';
import Coupon from '../../controllers/payment/coupon';
import Tour from '../../controllers/model/tour';
import UserUpdate from '../../controllers/user/update';
import twilioController from '../../controllers/twilio/controller';
import Customer from '../../controllers/payment/customer';
import Subscription from '../../controllers/payment/subscription';
import PlanController from '../../controllers/plan/index';
import Feature from '../../controllers/feature';
import Template from '../../models/template';
import UserTemplate from '../../models/user_template';
import * as EmailController from '../email/email.controller';
import resourceLimitController from '../../controllers/responseLimit/index';
import getPoll from '../../controllers/poll/getPoll';
import updatePoll from '../../controllers/poll/update';
import insertNotification from '../../controllers/notification/insert';
import paymentIntent from '../../controllers/payment/intent';
import * as inviteLib from '../../lib/invite';
import * as appsumoLib from '../../lib/appsumo';
import handleValidationErrors from '../../lib/handleValidationErrors';
import BallotError from '../../lib/errors/BallotError';
import * as userSettingLib from '../../lib/userSettings';
import * as usersLib from '../../lib/users';
import * as userInfoLib from '../../lib/userInfo';

const DDBThroughput = {
  local: 1,
  staging: 7,
  prod: 30
};

const getPlan = (req, res) => {
  PlanController.getPlanById(req.query.planId, (plan) => {
    res.send({ plan });
  }, (err) => {
    console.log(err);
    return res.status(400).json({ error: 'error when getting user plan' });
  });
};

const getPlans = (req, res) => {
  PlanController.getPlans((planList) => {
    res.send({ plans: planList });
    // callbak(planList);
  }, () => res.status(400).json({ error: 'error when getting plans list' }));
};

const checkCoupon = async (req, res, next) => {
  if (!req.query.coupon) {
    return res.status(400).json({ error: 'Missing parameter: please add coupon to the request' });
  }
  try {
    const coupon = await Coupon.get(req.query.coupon);
    if (coupon && coupon.valid) {
      res.send({
        percent_off: coupon.percent_off,
        currency: coupon.currency,
        amount_off: coupon.amount_off,
      });
    } else {
      res.send({});
    }
  } catch (error) {
    next(error);
  }
};

const updateLimitAndSendPlanChangedEmail = (user, plan, isRecurring = true) => {
  Subscription.cancel(user.user_setting.stripeSubscriptionId, async (err) => {
    if(plan.id > 2 && plan.id !== 8) {
      await updatePollTextReplies(user.id);
    }
    if (!plan.recurring) {
      await userSettings.updateActivatingDate(user.id, plan.length);
      await userSettings.resetDeactivatingDate(user.id);
      if (plan.length === 'year') {
        plan.responses *= 12;
      }
      if (plan.previousPlan.name === 'Free') {
        plan.responses -= plan.previousPlan.responses;
        plan.clearUsedResponses = true;
      }
      await userInfoLib.update({ userId: user.id, planId: plan.id });
      await resourceLimitController.updateLimit({ plan, userId: user.id });
    }
    if (plan.previousPlan.name === 'Web Only') {
      try {
        await userEventCode.assignNew({
          userId: user.id
        });
      } catch(e) {
        console.log('Failed userEventCode.assignNew', e);
      }
    }
    sendPlanChangeEmail('User changed plan', user, plan);
  });
};

const unsubscribePlan = (req, res) => {
  Subscription.cancel(req.user.user_setting.stripeSubscriptionId, (err) => {
    res.status(err ? 400 : 200).end();
  });
};

const changePlan = (req, res, next) => {
  try {
    const {
      paymentData,
      coupon,
      planId,
      recurring
    } = req.body;
    const user = req.user;
    const {
      id: userId,
      planId: currentPlanId,
      plan: {
        tierId: currentPlanTier
      },
      email,
      accountName
    } = user;

    PlanController.getPlanById(planId, async (plan) => {
      plan.recurring = recurring;
      plan.previousPlan = await PlanController.getPlanByIdAsync(currentPlanId);
      if (plan.price === 0) {
        return switchToFreePlan(user, plan, async (err) => {
          if (err) {
            res.status(400).json({ error: 'User plan was not changed' });
          } else {
            await track({
              event_type: 'billing',
              user_id: email,
              event_properties: {
                plan,
                recurring,
                type: 'Free'
              },
              user_properties: {
                userId,
                accountName
              },
              price: plan.price,
              revenue: plan.price,
              productId: planId
            });
            res.send({});
          }
        });
      }

      const {
        customerId
      } = await Customer.getOrCreateCustomerId(userId, planId, plan.price || plan.recurringPrice, user.email, paymentData);
      if (!customerId) {
        return next(new BallotError({
          message: 'User plan was not changed',
          id: 'CUSTOMER_ID',
          statusCode: 400
        }));
      }

      const onStripeOpComplete = async (error, subscription = {}) => {
        if (error) {
          return next(new BallotError({
            message: error,
            id: 'CREATE_SUBSCRIPTION',
            statusCode: 400
          }));
        }
        if ((subscription || {}).status === 'active') {
          onPlanUpgrade(user, plan, (error) => {
            if (error) {
              return next(new BallotError({
                message: error,
                id: 'PLAN_UPGRADE',
                statusCode: 400
              }));
            }
            res.send(subscription);
          });
        } else {
          res.send(subscription);
        }
        onPlanUpgrade(user, plan, async (error) => {
          if (error) {
            return res.status(400).json({ error });
          }
          await track({
            event_type: 'billing',
            user_id: email,
            event_properties: {
              plan,
              recurring,
              type: 'recurring'
            },
            user_properties: {
              userId,
              accountName
            },
            price: plan.recurringPrice,
            revenue: plan.recurringPrice,
            productId: planId
          });
          res.send({});
        });
      };
      if (recurring) {
        Subscription.create({
          customer: customerId,
          user,
          plan,
          coupon,
        }, onStripeOpComplete);
      } else {
        res.send(await oneTimeCharge(user, plan, customerId, coupon));
        await track({
          event_type: 'billing',
          user_id: email,
          event_properties: {
            plan,
            recurring,
            type: 'one-time'
          },
          user_properties: {
            userId,
            accountName
          },
          price: plan.price,
          revenue: plan.price,
          productId: planId
        });
      }
    }, () => {
      return next(new BallotError({
        message: 'Selected plan doesn\'t exist',
        id: 'GET_PLAN_BY_ID',
        statusCode: 404
      }));
    });
  } catch (error) {
    next(error);
  }
};

const switchToFreePlan = (user, plan, cb) => {
  if (user.planId === plan.id) {
    return cb(null);
  }
  UserUpdate(user, ['planId'], [plan.id], () => {
    updateLimitAndSendPlanChangedEmail(user, plan);
    cb(null);
  }, () => {
    cb(true);
  });
};

const oneTimeCharge = async (user, plan, customerId, coupon) => {
  const finalCost = await Coupon.getDiscountedPrice({ coupon, amount: plan.price });
  return paymentIntent.createPaymentIntent({ customerId, amount: Math.ceil(finalCost), plan, user });
};

const onPlanUpgrade = (user, plan, cb) => {
  UserUpdate(user, ['planId'], [plan.id], async () => {
    updateLimitAndSendPlanChangedEmail(user, plan);
    cb(null);
  }, () => {
    cb('User plan was not changed');
  });
};

const validateCardParameters = [
  checkBody('planId', 'planId is required and should be a number').isInt(),
  checkBody('email', 'email is required').isEmail(),
  checkBody('paymentMethod', 'paymentMethod is required and should be a string').isString(),
  (req, res, next) => {
    const result = (validationResult.withDefaults({
      formatter: (error) => {
        return error.msg
      }
    }))(req);

    if (!result.isEmpty()) {
      return res.status(400).json({error: 'Missing parameters', details: result.array()});
    }
    next();
  }
];

const updateUserCardInfo = async (req, res) => {
  const amount = 0;
  try {
    const { planId, email, paymentMethod } = req.body;
    const { customerId, created } = await Customer.getOrCreateCustomerId(req.user.id, planId, amount, email, paymentMethod);
    if (!customerId) {
      return res.status(400).json({ error: 'Error when creating stripe customer' });
    }
    if (created) {
      res.send({});
    } else {
      await Customer.updateCustomerCard(req.user.id, planId, amount, customerId, paymentMethod);
      res.send({});
    }
  } catch (error) {
    next(error);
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
  } catch (e) {
    throw new BallotError({ message: e, id: 'REGISTRATION_GET_GENERIC_CALLING_CODE', statusCode: 500 });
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
        body: {
          phoneNumber,
          countryCode,
          test: isTest
        },
        user: {
          id: userId,
          email
        }
      } = req;

      req.body.countryCode = countryCode.toUpperCase();

      const countryCodeNumeric = getGenericCallingCode({ countryCode, phoneNumber });

      const phoneSID = await twilioController.buyPhoneNumber({
        phoneNumber,
        email,
        isTest
      });
      
      req.body.phoneNumber = phoneNumber.replace(`+${countryCodeNumeric}`, '');

      await userSettingLib.updateByUserId({ 
        userId,
        data: {
          phoneSID
        }
      });

      next();
    } catch (e) {
      next(e);
    }
  }
];

const updateUser = (req, res) => {
  if (!req.user || !req.body) {
    return res.status(400).end();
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
    if(--fields > 0) return;
    if(updateStatus) {
      res.send({});
    } else {
      res.status(400).json({
        error: 'Failed to update user'
      });
    }
  };

  const updateField = (user, key, value) => {
    UserUpdate(user, [key], [value], () => {
      if (key === 'phoneNumber') {
        resourceLimitController.updatePhoneNumber(user.id, Number(value), fieldsToChange.countryCode);
      }
      fieldUpdated(true);
    }, (err) => {
      console.log(err);
      fieldUpdated(false);
    });
  };

  for (const key in fieldsToChange) {
    if(!fieldsToChange[key]) continue;
    ++fields;
    updateField(req.user, key, fieldsToChange[key]);
  }
  if(!fields) {
    fieldUpdated(false);
  }
};

const getUniqueAccountName = async (cb) => {
  let accountName = '';
  let user = {};
  while(user) {
    accountName = utils.uuidv4();
    user = await User.findOne({
      where: {
        accountName
      }
    });
  }
  return accountName;
};

const giveInitialAccountName = async (req, res, next) => {
  try {
    const {
      data: {
        userId
      }
    } = req;
    const accountName = await getUniqueAccountName();
    await User.update({
      accountName
    }, {
      where: {
        userId
      }
    });
    req.data.accountName = accountName;
    next();
  } catch(e) {
    console.log('Failed giveInitialAccountName', e);
    res.status(500).end();
  }
};

const insertUserSettings = (req, res, next) => {
  UserSettings.create({ userId: req.data.userId }).then((userSettings) => {
    next();
  }).catch((err) => {
    res.status(400).json('initial settings are not created');
  });
};

const insertEndpointSettings = (req, res, next) => {
  endpointSetting.create({ userId: req.data.userId }).then((endpointSetting) => {
    next();
  }).catch((err) => {
    res.status(400).json('endpoint settings not created');
  });
};

const insertDefaultFeatures = async (req, res, next) => {
  try {
    const {
      data: {
        userId
      }
    } = req;
    await Feature.addFeaturesForUser(userId);
    next();
  } catch(e) {
    next(e);
  }
};

const addDefaultView = (req, res, next) => {
  View.create({
    userId: req.data.userId,
    type: 'play',
    name: 'poll',
  }).then((view) => {
    next();
  }).catch((err) => {
    res.status(400).json('Unable to create default view');
  });
};

const checkForSpecialCodes = async (req, res, next) => {
  try {
    const {
      body: {
        appsumoCode: appsumoCodeInBody,
        inviteCode: inviteCodeInBody
      },
      query: {
        appsumoCode: appsumoCodeInQuery,
        inviteCode: inviteCodeInQuery
      },
      user: {
        id: userId
      }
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
        code: appsumoCode
      });
      await usersLib.assignSource({
        userId,
        campaign: 'appsumo',
        role: 'admin'
      });
      req.data.adminId = userId;
      req.data.plan = await appsumoLib.getPlanInfo(redeemedCount);
      await inviteLib.setLimit({
        userId,
        limit: req.data.plan.numUsers - 1
      });
    } else {
      await inviteLib.accept({
        token: inviteCode,
        userId
      });
      const {
        userId: adminId
      } = await inviteLib.getInvite({
        invitedUserId: userId,
        token: inviteCode
      });
      const adminSource = await usersLib.getSource(adminId);
      await usersLib.assignSource({
        userId,
        campaign: adminSource && adminSource.substring(0, adminSource.indexOf('.')),
        role: 'invitee'
      });
      req.data.adminId = adminId;
      req.data.plan = null;
      if (adminSource.includes('appsumo')) {
        const redeemedCount = await appsumoLib.getRedeemedCodesCount(adminId);
        req.data.plan = await appsumoLib.getPlanInfo(redeemedCount);
      }
    }
    next();
  } catch (e) {
    next(e);
  }
};

const checkAccountName = (req, res) => {
  const accountName = req.query.accountName;
  if (!accountName) return res.status(400).json({ error: 'account name is not provided' });

  User.findOne({ where: { accountName } })
    .then((user) => {
      if (user) {
        res.status(409).json({ error: 'Event name is already taken' });
      } else {
        res.send({});
      }
    }).catch((err) => {
      console.log('error when checking account name availability');
    });
};

const giveInitialPlan = async (req, res, next) => {
  try {
    const {
      data: {
        userId
      }
    } = req;
    const plans = await PlanController.getPlansByCharacteristics({
      location: 'us',
      userStatus: 's',
      length: 'month',
      isRecurring: 0,
      mediums: ['web', 'sms', 'twitter']
    });
    if (!plans || !plans.length) {
      throw new Error('Failed to get initial plans');
    }
    const freePlan = plans.find((plan) => plan.name === 'Free');
    if (!freePlan) {
      throw new Error('Failed to find a free initial plan');
    }

    User.update({
      planId: freePlan.id
    }, {
      where: {
        userId
      }
    })
    .then((updated) => {
      req.data.planId = freePlan.id;
      req.data.id = userId;
      sendPlanChangeEmail('New user registered', req.data, freePlan);
      next();
    })
    .catch((e) => {
      next(new BallotError({ message: e, id: 'GIVE_INITIAL_PLAN', statusCode: 400 }));
    });
  } catch (e) {
    next(e);
  }
};

const setDefaultTemplates = (req, res, next) => {
  Template.findAll({
      where: {
        hidden: false
      }
    })
    .then((templates) => {
      const templatesInfo = [];
      for (const template of templates) {
        templatesInfo.push({
          userId: req.data.userId,
          templateId: template.templateId,
        });
      }
      UserTemplate.bulkCreate(templatesInfo)
        .then(() => {
          console.log('Success');
          next();
        }).catch((err) => {
          console.log('error creating user default templates', err);
          res.status(400).json({ error: 'error while creating user template' });
        });
    }).catch((err) => {
      console.log('error finding templates');
      res.status(400).json({ error: 'there are no templates in out database' });
    });
};

const setInitialTours = (req, res, next) => {
  const tourModel = Tour.get();
  UserTour.create({
    userId: req.data.userId,
    tour: JSON.stringify(tourModel),
  }).then(() => {
      next();
  }).catch((err) => {
    console.log('Failed to create user tours', err);
    res.status(500).end();
  });
};

const updatePollTextReplies = async (userId) => {
  let polls = await getPoll.getAllPollsByUserId(userId);
  polls = getPoll.filterPollsByTextReply(polls, {
    filter: '. Powered by swiftpolling.com',
    replace: ''
  });
  await processTextReplyUpdates(polls);
};

const googleRecaptcha = (token) =>
  request({
    method: 'POST',
    uri: 'https://www.google.com/recaptcha/api/siteverify',
    form: {
      secret: process.env.GRECAPTCHA_SECRET_KEY,
      response: token
    },
    json: true
  });

const reCaptchaVerify = async (req, res, next) => {
  const {
    extra
  } = req.body;
  try {
    if (!extra || !extra.recaptchaToken) {
      throw new Error('Missing recaptchaToken');
    }
    const {
      success,
      action,
      score
    } = await googleRecaptcha(extra.recaptchaToken);
    if (!success || action !== 'signup' || score < 0.5) {
      throw new Error('Possible BOT/FAKE request');
    }
    next();
  } catch (e) {
    throw new BallotError({ message: e, id: 'RECAPTCHA_VERIFY', statusCode: 400 });
  }
};

const processTextReplyUpdates = async (polls) => {
  const maxRequests = DDBThroughput[process.env.NODE_ENV];
  let numRequests = 0;
  while(numRequests < maxRequests && polls.length) {
    const poll = polls.shift();
    await updatePoll.updateTextReply({
      pollId: poll.id,
      textReply: poll.poll_setting.textReply
    });
    numRequests++;
  }
  polls.length && setTimeout(async () => {
    await processTextReplyUpdates(polls);
  }, 1000);
};

let sendPlanChangeEmail = (subject, user, plan) => {
  let { id: userId, name: userName, email: email } = user;
  let planName = `[${plan.name}][${plan.location}][${plan.userStatus}][${plan.length}]`;
  let planId = plan.id;
  const body = `Hi Swift support,<br><br>
              User has changed the plan:<br><br>
              User name - ${userName}<br>
              User email - ${email}<br>
              User id - ${userId}<br>
              New plan name - ${planName} <br>
              New plan id - ${planId}<br>
              `;


  EmailController.sendEmail({
    subject,
    body,
    email: process.env.supportMail
  }, (err, response) => {
    // res.status(response.statusCode).json(response.body);
  });
};

export default {
  getPlans,
  getPlan,
  changePlan,
  unsubscribePlan,
  getPhoneNumbers,
  checkCoupon,
  reCaptchaVerify,
  checkForSpecialCodes,
  changePhoneNumber,
  insertUserSettings,
  insertEndpointSettings,
  insertDefaultFeatures,
  addDefaultView,
  giveInitialAccountName,
  setDefaultTemplates,
  setInitialTours,
  updateUser,
  updateUserCardInfo,
  checkAccountName,
  giveInitialPlan,
  updatePollTextReplies,
  onPlanUpgrade,
  validateCardParameters
};
