import Stripe from 'stripe';
const stripe = Stripe(process.env.stripeSecretKey);
const stripeWebhookSecret = process.env.stripeWebhookSecret;

const injest = (req, res) => {
  const signature = req.headers['stripe-signature'];
  console.log('Stripe signature', signature);
  try {
    let event = stripe.webhooks.constructEvent(req.body, signature, stripeWebhookSecret);
    console.log('Stripe Event', event);
    res.status(200).end();
  }
  catch (err) {
    console.log('Failed to parse Stripe Event', err);
    res.status(400).end();
  }
};

export default {
  injest
};