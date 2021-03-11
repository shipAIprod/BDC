import * as planLib from '../../lib/plans';
import BallotError from '../../lib/errors/BallotError';
import Customer from '../../controllers/payment/customer';
import insertNotification from '../../controllers/notification/insert';
import Subscription from '../../controllers/payment/subscription';
import * as stripePaymentProviderLib from '../../lib/providers/payment/stripe';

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
    isRecurring: +isRecurring || null,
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

export const changePlan = async (req, res, next) => {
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
    } = user;

    const plan = await planLib.getPlanById(planId);

    plan.recurring = recurring;
    plan.previousPlan = await planLib.getPlanById(currentPlanId);

    if (plan.price === 0) {
      return planLib.switchToFreePlan(user, plan, (err) => {
        if (err) {
          return next(new BallotError({
            message: err,
            id: 'GET_PLAN_LIMIT',
            statusCode: 400
          }));
        } else {
          res.send({});
        }
      });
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
        id: 'GET_PLAN_LIMIT',
        statusCode: 400
      });
    }

    const onStripeOpComplete = async (error, response = {}) => {
      if (error) {
        return next(new BallotError({
          message: error,
          id: 'GET_PLAN_LIMIT',
          statusCode: 400
        }));
      }

      if (response.trial && response.trial.active) {
        await insertNotification.new({
          text: `Your new plan (${plan.name}), will kick in ${Math.round(response.trial.time/60/60/24)} days, when your current plan expires`,
          url: null,
          userIds: [userId]
        });
      }

      planLib.onPlanUpgrade(user, plan, (error) => {
        if (error) {
          return next(new BallotError({
            message: error,
            id: 'GET_PLAN_LIMIT',
            statusCode: 400
          }));
        }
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
      res.send(await stripePaymentProviderLib.oneTimeCharge(user, plan, customerId, coupon));
    }
  } catch (e) {
    next(e);
  }
};


export const unsubscribePlan = (req, res, next) => {
  Subscription.cancel(req.user.user_setting.stripeSubscriptionId, (err) => {
    if (err) {
      return next(new BallotError({
        message: err,
        id: 'PLAN_UNSUBSCRIBE',
        statusCode: 400
      }));
    }
    res.json({});
  });
};