import Stripe from 'stripe';
import BallotError from '../../../errors/BallotError';
import Coupon from '../../../../controllers/payment/coupon';
import paymentIntent from '../../../../controllers/payment/intent';
//TODO: MOVE TO SECRET MANAGER
const stripe = Stripe(process.env.stripeSecretKey);

export const getChargesList = (customerId) => new Promise((y, n) => {
  stripe.charges.list({
    limit: 50,
    customer: customerId,
  }, (err, charges) => {
    (err) ? n(new BallotError({ message: err, id: 'GET_CHARGES_LIST', status: 500 })) : y(charges);
  });
});

export const oneTimeCharge = async (user, plan, customerId, coupon) => {
  try {
    const finalCost = await Coupon.getDiscountedPrice({ coupon, amount: plan.price });
    return await paymentIntent.createPaymentIntent({ customerId, amount: Math.ceil(finalCost), plan, user });
  } catch (err) {
    throw new BallotError({ id: 'ONE_TIME_CHARGE', message: err });
  }
};

export const getPaymentIntentsList = (customerId) => {
  try {
    return stripe.paymentIntents.list({
      limit: 50,
      customer: customerId
    });
  } catch (err) {
    throw new BallotError({
      message: err,
      id: 'GET_PAYMENT_INTENTS_LIST',
      status: 500
    });
  }
};
