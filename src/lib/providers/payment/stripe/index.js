import Stripe from 'stripe';
import BallotError from '../../../errors/BallotError';

//TODO: MOVE TO SECRET MANAGER
const stripe = Stripe(process.env.stripeSecretKey);

export const getChargesList = (customerId) => new Promise((y, n) => {
  stripe.paymentIntents.list({
    limit: 50,
    customer: customerId
  }, (err, payments) => {
    (err) ? n(new BallotError({ message: err, id: 'GET_PAYMENTS_LIST', status: 500 })) : y(payments);
  });
});
