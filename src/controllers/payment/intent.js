const stripe = require("stripe")(process.env.stripeSecretKey);

console.log('payment.intent - process.env.stripeSecretKey', process.env.stripeSecretKey);

const createSetupIntent = () => stripe.setupIntents.create();

const getDefaultPaymentMethod = async (customerId) => {
  const customer = await stripe.customers.retrieve(customerId);
  const { invoice_settings: { default_payment_method: defaultPaymentMethod } } = customer;
  return defaultPaymentMethod ? defaultPaymentMethod : customer.default_card;
};

const createPaymentIntent = async ({ customerId, amount, plan, user }) => {
  const defaultPaymentMethod = await getDefaultPaymentMethod(customerId);
  try {
    const paymentIntent = await stripe.paymentIntents.create({
      amount,
      currency: 'usd',
      customer: customerId,
      payment_method: defaultPaymentMethod,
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
    console.log('error', error);
    const paymentIntentRetrieved = await stripe.paymentIntents.retrieve((error.raw.payment_intent || {}).id);
    return { intent: paymentIntentRetrieved };
  }
};

export default {
  createSetupIntent,
  createPaymentIntent
};
