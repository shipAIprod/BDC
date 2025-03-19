import * as planLib from '../../lib/plans';
import BallotError from '../../lib/errors/BallotError';
import Customer from '../../controllers/payment/customer';
import insertNotification from '../../controllers/notification/insert';
import Subscription from '../../controllers/payment/subscription';
import * as stripePaymentProviderLib from '../../lib/providers/payment/stripe';
import track from '../../lib/providers/tracking';
import * as hubspotLib from '../../lib/hubspot';
import gamify from '../../controllers/gamification';

export const getAll = async (req, res) => {
  const {
    length,
    location,
    userStatus,
    isRecurring,
    responses,
    mediums
  } = req.query;
  if (!location || !userStatus) {
    return res.json([]);
  }
  res.json(await planLib.getPlansByCharacteristics({
    length: length || null,
    location,
    userStatus,
    responses: responses || null,
    mediums: (mediums || 'web,sms,twitter').split(',')
  }));
};

export const toJSON = (req, res) => {
  const {
    data: {
      plan,
      plans
    }
  } = req;

  if (plan) {
    return res.json(planLib.toJSON(plan.get()));
  }
  if (plans) {
    return res.json(plans.map((plan) => planLib.toJSON(plan.get())));
  }

  res.sendStatus(404);
};

export const getPlan = async (req, res, next) => {
  try {
    const {
      query: {
        planId
      }
    } = req;

    const plan = await planLib.getByPlanId(planId);
    res.json({ plan });
  } catch (err) {
    next(err);
  }
};

export const getPlans = async (req, res, next) => {
  try {
    const planList = await planLib.getPlans();
    res.json({ plans: planList });
  } catch (err) {
    next(err);
  }
};

export const setPlanResponseLimit = async (req, res, next) => {
  try {
    const {
      data: {
        planId
      }
    } = req;

    req.data.planLimit =  await planLib.getPlanLimit(planId);

    if (!req.data.planLimit) {
      throw new BallotError({
        message: 'No plan limit found',
        id: 'GET_PLAN_LIMIT',
        statusCode: 404
      });
    }
    next();
  } catch (err) {
    next(err);
  }
};

/** @type {import('express').RequestHandler} */
export const changePlan = async (req, res, next) => {
  try {
    const {
      body: {
        paymentData,
        coupon,
        planId
      },
      user
    } = req;

    const {
      id: userId,
      planId: currentPlanId,
      email,
      accountName
    } = user;

    const [plan, previousPlan] = await Promise.all([
      planLib.getByPlanId(planId),
      planLib.getByPlanId(currentPlanId)
    ]);

    plan.recurring = +(plan.length === 'year' || plan.length === 'month');
    plan.previousPlan = previousPlan;

    await hubspotLib.addDeal({
      email,
      paymentDate: Date.now(),
      amount: plan.recurring ? plan.recurringPrice : plan.price,
      plan: plan.name,
      length: plan.length,
      externalId: plan.externalId
    });
    await hubspotLib.updateContact(email, {
      sku: plan.SKU,
      plan: plan.name,
      accountStatus: 'Active',
      previousPlan: previousPlan.name,
      planStartDate: Date.now(),
      planInterval: plan.length,
      planExpiryDate: Date.now()
    });

    plan.price !== 0 && await gamify.setCanGamify(userId, true);

    if (plan.price === 0) {
      await planLib.switchToFreePlan(user, plan);
      await track({
        event_type: 'billing',
        user_id: email,
        event_properties: {
          plan,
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

      return res.sendStatus(200);
    }

    const { customerId } = await Customer.getOrCreateCustomerId(
      userId,
      planId,
      plan.price || plan.recurringPrice,
      user.email,
      paymentData
    );

    if (!customerId) {
      throw new BallotError({
        message: 'User plan was not changed',
        id: 'CUSTOMER_ID',
        statusCode: 400
      }); 
    }

    if (plan.recurring) {
      const subscription = await Subscription.create({
        customer: customerId,
        user,
        plan,
        coupon,
      });

      if ((subscription.trial || {}).active) {
        await insertNotification.new({
          text: `Your new plan (${plan.name}), will kick in ${Math.round(subscription.trial.time/60/60/24)} days, when your current plan expires`,
          url: null,
          userIds: [userId]
        });
      }

      if ((subscription || {}).status === 'active') {
        await planLib.onPlanUpgrade(user, plan);

        await track({
          event_type: 'billing',
          user_id: email,
          event_properties: {
            plan,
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
      }

      return res.sendStatus(200);
    }

    const charge = await stripePaymentProviderLib.oneTimeCharge(user, plan, customerId, coupon);
    await track({
      event_type: 'billing',
      user_id: email,
      event_properties: {
        plan,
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

    res.send(charge);
  } catch (err) {
    next(err);
  }
};

export const unsubscribePlan = async (req, res, next) => {
  try {
    await Subscription.cancel(req.user.user_setting.stripeSubscriptionId);
    res.sendStatus(200);
  } catch (err) {
    next(err);
  }
};