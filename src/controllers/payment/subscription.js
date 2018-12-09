const stripe = require('stripe')(process.env.stripeSecretKey);
import PaymentLog from './createUpdate';
import Coupon from './coupon';
import userPlan from '../user/plan';

const create = ({customer, quantity, coupon, user}, cb) => {
  Coupon.get(coupon, async (couponData) => {
    const params = {
      customer,
      items: [
        {
          plan: 'plan_E5GrFTIv28elKm', // TODO: Generalize
          quantity
        },
      ]
    };
    if([1, 8].indexOf(user.planId) === -1) {
      // TODO: Trial period, this will be 2 hours before their current plan is to expire, is that enough time (what if credit card declines)?
      params.trial_end = await userPlan.getTimeToExpiry(user.id);
    }
    if(couponData) {
      params.items[0].coupon = coupon;
    }
    stripe.subscriptions.create(params, (err, subscription) => {
      err && console.log('Stripe failed create subscription:', err);
      cb(err ? 'Failed to subscribe user to plan, please try again or contact support' : null);
    });
  });
};

const cancel = (subscriptionId, cb) => {
  stripe.subscriptions.del(subscriptionId, (err, confirmation) => {
    err && console.log('Stripe failed delete subscription:', err);
    cb(err ? 'Failed to unsubscribe user from plan, please try again or contact support' : null);
  });
};

export default {
  create,
  cancel
};