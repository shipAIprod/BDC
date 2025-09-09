import BallotError from '../../lib/errors/BallotError';
import UserSettings from '../../models/user_settings';
import User from '../../models/user';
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

    // Also set isPaidUser flag to true when user gets a Stripe subscription
    await User.update({
      isPaidUser: true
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

const create = async ({ customer, user, plan, coupon }) => {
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

    return subscription;
  } catch (err) {
    throw new BallotError({
      message: err,
      id: 'CREATE_SUBSCRIPTION'
    });
  }
};

const cancel = async (subscriptionId) => {
  try {
    if (!subscriptionId) return;

    const confirmation = await stripe.subscriptions.del(subscriptionId);
    console.log(`Subscription was canceled: [${JSON.stringify(confirmation)}]`);
    await clearSubscriptionId(subscriptionId);
  } catch (err) {
    throw new BallotError({
      message: err,
      id: 'CANCEL_SUBSCRIPTION'
    });
  }
};

const cancelByUserId = async (userId) => {
  try {
    const subscriptionId = (await UserSettings.findOne({
      where: {
        userId
      },
      raw: true
    })).stripeSubscriptionId;
    await cancel(subscriptionId);
  } catch (err) {
    console.log('Failed to cancel subscription', err);
    throw new BallotError({
      message: err,
      id: 'CANCEL_SUBSCRIPTION_BY_USER_ID'
    });
  }
};

export default {
  create,
  cancel,
  cancelByUserId,
  clear: clearSubscriptionId
};
