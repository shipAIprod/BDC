import Stripe from 'stripe';
const stripe = Stripe(process.env.stripeSecretKey);

const injest = (req, res) => {
  const signature = req.headers['stripe-signature'];
  try {
    let event = stripe.webhooks.constructEvent(req.body, signature, process.env.stripeWebhookSecret);
    console.log('Stripe Event', event);
    res.status(200).end();
  }
  catch (err) {
    res.status(400).end();
  }
};

export default {
  injest
};