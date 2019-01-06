import Stripe from 'stripe';
import PaymentLog from '../../controllers/payment/createUpdate';
import Invoice from './invoice';
import Charge from './charge';
import Subscription from './subscription';
import Customer from './customer';
import Plan from './plan';

const stripe = Stripe(process.env.stripeSecretKey);
const stripeWebhookSecret = process.env.stripeWebhookSecret;

const injest = async (req, res) => {
  const signature = req.headers['stripe-signature'];
  try {
    const event = stripe.webhooks.constructEvent(req.rawBody, signature, stripeWebhookSecret);
    res.status(200).end();
    console.log('Stripe Event:', JSON.stringify(event));
    switch(event.type) {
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
        // update entry in payment logs
      break;
      case 'invoice.upcoming':
        // TODO: Track?
      break;
    }
  }
  catch (err) {
    console.log('Failed to parse Stripe Event:', err);
    res.status(400).end();
  }
};

export default {
  injest
};