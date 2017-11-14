import Sequelize from 'sequelize';
import database from '../../lib/database.js';
import Plan from '../../models/plan';
import User from '../../models/user';
import UserSettings from '../../models/user_settings';
import View from '../../models/view';
import Coupon from '../../controllers/payment/coupon';
import UserUpdate from '../../controllers/user/update';
import twilioController from '../../controllers/twilio/controller';
import Customer from '../../controllers/payment/customer';
import Charge from '../../controllers/payment/charge';
import PlanController from '../../controllers/plan/index';
import Template from '../../models/template';
import UserTemplate from '../../models/user_template';
import * as EmailController from '../email/email.controller';
import resourceLimitController from '../../controllers/responseLimit/index';
import Stripe from 'stripe';
import randtoken from 'rand-token';

const getPlan = (req, res) => {
  PlanController.getPlanById(req.query.planId, (plan) => {
    res.send({plan});
  }, (err) => {
    console.log(err);
    return res.status(400).json({ error: 'error when getting user plan'});
  });
};


const getPlans = (req, res) => {
  PlanController.getPlans((planList) => {
    res.send({plans: planList});
    // callbak(planList);
  }, () => res.status(400).json({ error: 'error when getting plans list'}));
};

const checkCoupon = (req, res) => {
  if (!req.query.coupon) {
    return res.status(400).json({ error: 'Missing parameter: please add coupon to the request'});
  }
  Coupon.get(req.query.coupon, (coupon) => {
    console.log('coupon', coupon);
    if (coupon) {
      res.send({
        percent_off: coupon.percent_off,
        currency: coupon.currency,
        amount_off: coupon.amount_off,
      });
    } else {
      res.send({});
    }
  });
};

const changePlan = (req, res) => {
  const onlyUpgrade = req.body.onlyUpgrade || false;
  const paymentData = req.body.paymentData;
  const userId = req.user.id;
  const coupon = req.body.coupon;
  const planId = req.body.planId;
  PlanController.getPlanById(planId, (plan) => {
    User.findOne({where: {id: userId},
      include: [
        Plan,
      ]}).then((user) => {
        const currentPlanPrice = user.plan.price;
        if (plan.price === 0) {
          if (user.planId !== plan.id) {
            return UserUpdate(userId, ['planId'], [plan.id], () => {
              resourceLimitController.updateLimit(plan.id, userId);
              sendPlanChangeEmail('User changed plan', user.name, user.email, userId, plan.name, plan.id);
              res.send({});
            }, () => {
              res.status(400).json({error: 'User plan was not changed'});
            });
          }
          return res.send({});
        }
        const amount = plan.price - currentPlanPrice;
        Customer.getOrCreateCustomerId(userId, planId, amount, user.email, paymentData, (customerId) => {
          if (!customerId) {
            return res.status(400).json({error: 'User plan was not changed'});
          }

          Charge.doCharge(userId, plan.id, amount, customerId, coupon, () => {
            UserUpdate(userId, ['planId'], [plan.id], () => {
              if (user.planId === 1) {
                resourceLimitController.getPlanInfo(user.id, (planInfo) => {
                  let previousPlanLimit = planInfo.planLimit;
                  resourceLimitController.updateLimit(plan.id, userId, previousPlanLimit);
                  sendPlanChangeEmail('User changed plan', user.name, user.email, userId, plan.name, plan.id);
                  res.send({});
                });
              } else {
                resourceLimitController.updateLimit(plan.id, userId);
                sendPlanChangeEmail('User changed plan', user.name, user.email, userId, plan.name, plan.id);
                res.send({});
              }
            }, () => {
              res.status(400).json({error: 'User plan was not changed'});
            });
          }, () => {
            res.status(400).json({error: 'User plan was not changed'});
          });
        });
      });
  }, () => {
    res.status(400).json({error: "selected plan doesn't exist"});
  });
};

const updateUserCardInfo = (req, res) => {
  const stripe = Stripe(process.env.stripeSecretKey);
  const amount = 0;
  const planId = req.body.planId;
  Customer.getOrCreateCustomerId(req.user.id, planId, amount, req.body.token.email, req.body.token, (stripeCustomerId, created) => {
    if (!stripeCustomerId) {
      res.status(400).json({error: 'Error when creating stripe customer'});
    }
    if (created) {
      res.send({});
    } else {
      Customer.updateCustomerCard(req.user.id, planId, amount, stripeCustomerId, req.body.token, () => {
        res.send({});
      }, (msg) => {
        res.status(400).json(msg);
      });
    }
  });
};

const getPhoneNumbers = (req, res) => {
  const areaCode = req.query.areaCode;
  twilioController.getPhoneNumbersByAreCode(areaCode, (list) => {
    res.send(list);
  });
};

const changePhoneNumber = (req, res, next) => {
  const reg = /^[+]{0,1}[0-9]{8,15}$/;
  if (req.body && req.body.phoneNumber && req.body.phoneNumber.match(reg).length) {
    User.findOne({where: {userId: req.user.id}}).then((user) => {
      twilioController.buyPhoneNumber(req.body.phoneNumber, user.email, (phoneSID) => {
        UserSettings.findOne({where: {userId: req.user.id}}).then(
          (userSetting) => {
            if (userSetting) {
              userSetting.updateAttributes({phoneSID}).then(() => {
                // res.send({});
                next();
              }).catch((err) => {
                console.log('error when updating phone number SID', err);
                res.status(400).json({error: 'phone number is not changed'});
              });
            } else {
              res.status(400).json({error: 'phone number is not changed 2'});
            }
          },
        ).catch(() => {
          res.status(400).json({error: 'phone number is not changed'});
        });
      }, () => {
        res.status(400).json({error: 'phone number is not changed'});
      });
    }).catch(() => {
      res.status(400).json({error: 'phone number is not changed'});
    });
  } else {
    res.status(400).json({error: 'invalid phone number'});
  }
};

const updateUser = (req, res) => {
  const fieldsToChange = ['accountName', 'phoneNumber', 'planId'];
  if (req.user && req.body) {
    for (const key in req.body) {
      if (fieldsToChange.indexOf(key) !== -1) {
        UserUpdate(req.user.id, [key], [req.body[key]], () => {
          if (key === 'phoneNumber') {
            resourceLimitController.updatePhoneNumber(req.user.id, Number(req.body[key]));
          }
          res.send({});
        }, (err) => {
          console.log(err);
          res.status(400).json({ error: 'user was not updated'});
        });
      }
    }
  }
};

const giveInitialAccountName = (req, res, next) => {
  // remove all the special characters from the initial account name
  const accountName = req.body.name.replace(/[^a-zA-Z0-9]/g, '');
  const userId = req.body.userId;
  // checking whether user with this account name already exist
  User.findOne({where: {accountName}})
    .then((user) => {
      if (user) {
        // if user exist then get the account name with highest index and increment the index (e.g. accountname4)
        database.query(`select * from auth_user where accountName like '${accountName}%' and ` +
          `accountName regexp '^${accountName}[0-9]*$' order by accountName desc limit 1`,
          { type: Sequelize.QueryTypes.SELECT})
          .then((duplicateUser) => {
            // find the next index for the account name
            const splittedAccountName = (duplicateUser[0].accountName.split(accountName));
            const index = !splittedAccountName[1] ? 1 : +splittedAccountName[1] + 1;

            const newAccountName = accountName + index;
            User.update({accountName: newAccountName}, {where: {userId}})
              .then((updatedUser) => {
                next();
              }).catch((err) => {
                console.log('error in update', err);
                res.status(400).json('initial account name is not set');
              });
          })
          .catch((err) => {
            console.log('error in update', err);
            res.status(400).json('initial account name is not set');
          });
      } else {
        User.update({accountName}, {where: {userId}})
          .then((updatedUser) => {
            next();
          }).catch((err) => {
            console.log('error in update', err);
            res.status(400).json('initial account name is not set');
          });
      }
    });
};

const insertUserSettings = (req, res, next) => {
  UserSettings.create({userId: req.body.userId}).then((userSettings) => {
    next();
  }).catch((err) => {
    res.status(400).json('initial settings are not created');
  });
};

const addDefaultView = (req, res, next) => {
  View.create({
    userId: req.body.userId,
    type: 'play',
    name: 'poll',
  }).then((view) => {
    next();
  }).catch((err) => {
    res.status(400).json('Unable to create default view');
  });
};

const checkAccountName = (req, res) => {
  const accountName = req.query.accountName;
  if (!accountName) return res.status(400).json({error: 'account name is not provided'});

  User.findOne({where: {accountName}})
    .then((user) => {
      if (user) {
        res.status(409).json({error: 'account name has already been taken.'});
      } else {
        res.send({});
      }
    }).catch((err) => {
      console.log('error when checking account name availability');
    });
};

const changeEventDate = (req, res) => {
  if (!req.user.id || !req.body.date) {
    return res.status(400).json({error: 'missing parameters'});
  }
  const activatingDate = new Date(+req.body.date);
  UserSettings.update({activatingDate: activatingDate.toISOString()}, {where: {userId: req.user.id}})
    .then((userSettings) => {
      res.send({});
    }).catch((err) => {
      res.status(400).json({error: 'error when changing activating date'});
      console.log('error when changing activating date', err);
    });
};

const giveInitialPlan = (req, res, next) => {
  Plan.findOne({where: { price: 0 }}).then((plan) => {
    if (plan) {
      User.update({planId: plan.id}, { where: { userId: req.body.userId}})
        .then((updated) => {
          req.planId = plan.id;
          sendPlanChangeEmail('New user registered', req.body.name, req.body.email, req.body.userId, plan.name, plan.id);
          next();
        })
        .catch((err) => {
          console.log('error when giving the user initial planId', err);
          res.status(400).json({ error: "we weren't able to give you an initial plan" });
        });
    } else {
      console.log('there are no free plan');
      res.status(400).json({ error: 'there is no free plan in our database' });
    }
  }).catch((err) => {
    console.log('error when getting free plan id', err);
    res.status(400).json({ error: 'there is no free plan in our database' });
  });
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
        userId: req.body.userId,
        templateId: template.templateId,
      });
    }
    UserTemplate.bulkCreate(templatesInfo)
    .then(() => {
      console.log('Success');
      next();
    }).catch((err) => {
      console.log('error creating user default templates', err);
      res.status(400).json({error: 'error while creating user template'});
    });
  }).catch((err) => {
    console.log('error finding templates');
    res.status(400).json({error: 'there are no templates in out database'});
  });
};

let sendPlanChangeEmail = (subject, name, email, userId, planName, planId) => {
  // let subject = 'User changed plan';
  const body = `Hi Swift support,<br><br>
              User has changed the plan:<br><br>
              User name - ${name}<br>
              User email - ${email}<br>
              User id - ${userId}<br>
              New plan name - ${planName} <br>
              New plan id - ${planId}<br>
              `;


  EmailController.sendEmail(subject, body, process.env.supportMail, (response) => {
    // res.status(response.statusCode).json(response.body);
  });
};

export default {
  getPlans,
  getPlan,
  changePlan,
  getPhoneNumbers,
  checkCoupon,
  changePhoneNumber,
  insertUserSettings,
  addDefaultView,
  giveInitialAccountName,
  setDefaultTemplates,
  updateUser,
  updateUserCardInfo,
  checkAccountName,
  changeEventDate,
  giveInitialPlan,
};
