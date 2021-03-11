import BallotError from '../../lib/errors/BallotError';
import UserSettings from '../../models/user_settings';
import Coupon from './coupon';

const stripe = require('stripe')(process.env.stripeSecretKey, {
  apiVersion: '2020-03-02',
});

const updateSubscriptionByUserId = async (subscriptionId, userId) => {
  try {
    await UserSettings.update({
      stripeSubscriptionId: subscriptionId
    }, {
      where: {
        userId
      }
    });
  } catch (e) {
    throw new BallotError({
      message: 'No External Id',
      id: 'UPDATE_SUBSCRIPTION_BY_USER_ID',
      statusCode: 500
    });
  }
};

const updateSubscriptionBySubscriptionId = async (oldSubscriptionId, newSubscriptionId) => {
  try {
    await UserSettings.update({
      stripeSubscriptionId: newSubscriptionId
    }, {
      where: {
        stripeSubscriptionId: oldSubscriptionId
      }
    });
  } catch (err) {
    throw new BallotError({
      id: 'UPDATE_SUBSCRIPTION',
      message: err,
      statusCode: 500
    });
  }
};

const clearSubscriptionId = (subscriptionId) => updateSubscriptionBySubscriptionId(subscriptionId, null);

const create = async ({ customer, user, plan, coupon }, cb) => {
  try {
    if (!plan.externalId) {
      throw new BallotError({
        message: 'No External Id',
        id: 'CREATE_SUBSCRIPTION',
        statusCode: 500
      });
    }
    const couponData = await Coupon.get(coupon);
    const params = {
      customer,
      coupon: couponData ? coupon : undefined,
      items: [{
        plan: plan.externalId,
        quantity: 1
      }],
      expand: ['latest_invoice.payment_intent']
    };
    const subscription = await stripe.subscriptions.create(params);
    await updateSubscriptionByUserId(subscription.id, user.id);
    cb(null, subscription);
  } catch (error) {
    console.log('Stripe failed create subscription:', error);
    const errorMessage = 'Failed to subscribe to plan, please try again or contact support';
    return cb(errorMessage);
  }
};

const cancel = (subscriptionId, cb) => {
  if (!subscriptionId) {
    return cb(null);
  }
  stripe.subscriptions.del(subscriptionId, async (err, confirmation) => {
    if (err && err.code !== 'resource_missing') {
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
  } catch (e) {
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