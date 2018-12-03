import Stripe from 'stripe';
const stripe = Stripe(process.env.stripeSecretKey);

const injest = (req, res) => {
  console.log('Stripe Event', req.headers, req.body);
  res.status(200).end();
};

export default {
  injest
};