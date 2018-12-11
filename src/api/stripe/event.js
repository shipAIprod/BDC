import Stripe from 'stripe';
import PaymentLog from '../../controllers/payment/createUpdate';
import Invoice from './invoice';
import Charge from './charge';
import Subscription from './subscription';
import Plan from './plan';

const stripe = Stripe(process.env.stripeSecretKey);
const stripeWebhookSecret = process.env.stripeWebhookSecret;

const injest = async (req, res) => {
  const signature = req.headers['stripe-signature'];
  try {
    const event = stripe.webhooks.constructEvent(req.rawBody, signature, stripeWebhookSecret);
    res.status(200).end();
    console.log('Stripe Event:', JSON.stringify(event));
    switch(req.params.object) {
      case 'plan':
        await Plan.handle(event);
      break;
      case 'charge':
        Charge.handle(event);
      break;
      case 'subscription':
        Subscription.handle(event);
      break;
      case 'invoice':
        Invoice.handle(event);
      break;
    }
    return;// TODO: Remove
    switch(event.type) {
      case 'invoice.created':
        // userSettings.stripeCustomerId
        // event.data.object.customer <- customerId
        // event.data.object.total
        PaymentLog.insertPaymentLog();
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
        PaymentLog.updatePaymentLog();
        // Extend account expiry
      break;
      case 'charge.failed':
        // update entry in payment logs
      break;
      case 'invoice.upcoming':
        // TODO: Track?
      break;
      case 'customer.subscription.deleted':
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