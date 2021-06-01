import Stripe from 'stripe';
import BallotError from '../../../errors/BallotError';

//TODO: MOVE TO SECRET MANAGER
const stripe = Stripe(process.env.stripeSecretKey);

export const getPaymentIntentsList = (customerId) => {
  try {
    return stripe.paymentIntents.list({
      limit: 50,
      customer: customerId
    });
  } catch (e) {
    throw new BallotError({
      message: err,
      id: 'GET_PAYMENT_INTENTS_LIST',
      status: 500
    });
  }
};
