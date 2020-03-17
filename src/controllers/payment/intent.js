const stripe = require("stripe")(process.env.stripeSecretKey);

const createSetupIntent = async (req, res) => res.send(await stripe.setupIntents.create());

const createPaymentIntent = async ({ customerId, amount, plan, user }) => {
  try {
    const customer = await stripe.customers.retrieve(customerId);
    if (customer && customer.invoice_settings && customer.invoice_settings.default_payment_method) {
      try {
        const paymentIntent = await stripe.paymentIntents.create({
          amount,
          currency: 'usd',
          customer: customerId,
          payment_method: customer.invoice_settings.default_payment_method,
          off_session: true,
          confirm: true,
          metadata: {
            planName: `[${plan.name}][${plan.location}][${plan.userStatus}][${plan.length}]`,
            planId: plan.id,
            userId: user.id,
            discount: ((plan.price - (amount / 100)) / plan.price * 100).toFixed(2)
          }
        });
        return { intent: paymentIntent };
      } catch (error) {
        const paymentIntentRetrieved = await stripe.paymentIntents.retrieve(error.raw.payment_intent.id);
        return { intent: paymentIntentRetrieved };
      }
    } else {
      throw new Error('No default payment method found');
    }
  } catch (error) {
    console.log('Failed to create an Intent', error);
    return { error: 'Failed to buy a plan' };
  }
};

export default {
  createSetupIntent,
  createPaymentIntent
};
