import Stripe from 'stripe';
import BallotError from '../../../errors/BallotError';

//TODO: MOVE TO SECRET MANAGER
const stripe = Stripe(process.env.stripeSecretKey);

export const getChargesList = (customerId) => new Promise((y, n) => {
  stripe.charges.list({
    limit: 50,
    customer: customerId,
  }, (err, charges) => {
    (err) ? n(new BallotError({ message: err, id: 'USER_GROUP_CREATE', status: 500 })) : y(charges);
  });
});
