const stripe = require('stripe')(process.env.stripeSecretKey, {
  apiVersion: '2020-03-02',
});
import Coupon from './coupon';
import UserSettings from '../../models/user_settings';

const updateSubscriptionByUserId = async (subscriptionId, userId) =>
  await UserSettings.update({
    stripeSubscriptionId: subscriptionId
  }, {
    where: {
      userId
    }
  });

const updateSubscriptionBySubscriptionId = async (oldSubscriptionId, newSubscriptionId) =>
  await UserSettings.update({
    stripeSubscriptionId: newSubscriptionId
  }, {
    where: {
      stripeSubscriptionId: oldSubscriptionId
    }
  });

const clearSubscriptionId = async (subscriptionId) =>
  await updateSubscriptionBySubscriptionId(subscriptionId, null);

const create = async ({customer, user, plan, coupon}, cb) => {
  if (!plan.externalId) {
    return cb(true);
  }
  try {
    const couponData = await Coupon.get(coupon);
    const params = {
      customer,
      items: [
        {
          plan: plan.externalId,
          quantity: 1
        }
      ]
    };
    let trial = {
      active: false
    };
    /*
    // TODO: Was considering letting them finish their current plan (by having a trial period for the new plan before first non-zero invoice), but it seems the expectation will be an immediate switch over
    if([1, 8].indexOf(user.planId) === -1) {
      const timeLeftInPlan = await userPlan.getTimeToExpiry(user.id);
      console.log('timeLeftInPlan', timeLeftInPlan);
      if(timeLeftInPlan > 0) {
        params.trial_end = Math.round(Date.now() / 1000) + timeLeftInPlan;
        trial.active = true;
        trial.time = timeLeftInPlan;
      }
    }
    */
    if (couponData) {
      params.coupon = coupon;
    }

    const subscription = await stripe.subscriptions.create(params);
    const savedSubscriptionId = await updateSubscriptionByUserId(subscription.id, user.id);
    cb(savedSubscriptionId ? null : errorMessage, { trial });
  } catch (error) {
    console.log('Stripe failed create subscription:', error);
    const errorMessage = 'Failed to subscribe to plan, please try again or contact support';
    return cb(errorMessage);
  }
};

const cancel = (subscriptionId, cb) => {
  if(!subscriptionId) {
    return cb(null);
  }
  stripe.subscriptions.del(subscriptionId, async (err, confirmation) => {
    if(err && err.code !== 'resource_missing') {
      console.log('Stripe failed delete subscription:', err);
    } else {
      err = null;
      await clearSubscriptionId(subscriptionId);
    }
    cb(err);
  });
};

const cancelByUserId = async (userId, cb) => {
  try {
    const subscriptionId = (await UserSettings.findOne({
      where: {
        userId
      },
      raw: true
    })).stripeSubscriptionId;
    cancel(subscriptionId, cb);
  } catch(e) {
    console.log('Failed to cancel subscription', e);
    cb(e);
  }
};

export default {
  create,
  cancel,
  cancelByUserId,
  clear: clearSubscriptionId
};