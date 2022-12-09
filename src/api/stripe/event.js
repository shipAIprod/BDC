import Stripe from 'stripe';
import Invoice from './invoice';
import Customer from './customer';
import Plan from './plan';
import * as userLib from '../../lib/users';
import * as planLib from '../../lib/plans';
import gamify from '../../controllers/gamification';

/** @type {import('stripe').Stripe} */
const stripe = Stripe(process.env.stripeSecretKey);
const stripeWebhookSecret = process.env.stripeWebhookSecret;

const injest = async (req, res, next) => {
  const signature = req.headers['stripe-signature'];
  try {
    const event = stripe.webhooks.constructEvent(req.rawBody, signature, stripeWebhookSecret);
    res.status(200).end();
    console.log('Stripe Event:', JSON.stringify(event));
    switch (event.type) {
      case 'plan.created':
      case 'plan.deleted':
      case 'plan.updated':
        await Plan.handle(event);
      break;
      case 'invoice.payment_succeeded':
        await Invoice.handle(event);
      break;
      case 'customer.subscription.deleted':
        await Customer.handle(event);
      break;
      case 'invoice.created':
        // userSettings.stripeCustomerId
        // event.data.object.customer <- customerId
        // event.data.object.total
        // PaymentLog.insertPaymentLog();
      break;
      case 'charge.succeeded':
        // update entry in payment logs
        // (need to update this function)
        // event.data.object.id <- chargeId (use this to find the row in payment_logs)
        // event.data.object.customer <- customerId
        // event.data.object.amount
        // event.data.object.card.id
        // event.data.object.card.brand
        // event.data.object.card.last4
        // event.data.object.card.fingerprint
        // event.data.object.card.exp_year
        // event.data.object.card.exp_month
        // PaymentLog.updatePaymentLog();
      break;
      case 'charge.failed':
        const user = await userLib.getByStripeSubscriptionId(event.data.object.id);
        await gamify.setCanGamify(user.id, false);
        // update entry in payment logs
      break;
      case 'invoice.upcoming':
        // TODO: Track?
      break;
      case 'payment_intent.succeeded':
        try {
          if (!event.data.object.metadata.planId) return;
          const user = await userLib.getByCustomerId(event.data.object.customer);
          const plan = await planLib.getPlanById(event.data.object.metadata.planId);
          plan.previousPlan = await planLib.getPlanById(user.planId);
          await planLib.onPlanUpgrade(user, plan);
        } catch (error) {
          console.log('Failed to upgrade user:', error);
          return res.status(400).end();
        }
      break;
    }
  }
  catch (err) {
    console.log('Failed to parse Stripe Event:', err);
    next(err);
  }
};

export default {
  injest
};
