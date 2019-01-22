import Stripe from 'stripe';
const stripe = Stripe(process.env.stripeSecretKey);

const getPlanInfo = async (planId) =>
  await stripe.plans.retrieve(planId);

export default {
  get: getPlanInfo
};
