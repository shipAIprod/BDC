import Stripe from 'stripe';
import UserSettings from '../../models/user_settings';
import PaymentLog from './createUpdate';
import BallotError from '../../lib/errors/BallotError';

const stripe = Stripe(process.env.stripeSecretKey);

const getOrCreateCustomerId = async (userId, planId, amount, userEmail, paymentMethod) => {
  const stripeCustomerId = await getExistingCustomerId(userId);
  if (stripeCustomerId) {
    return { customerId: stripeCustomerId, created: false };
  }
  if (!paymentMethod) return { customerId: null };
  const customerId = await create(userId, planId, amount, userEmail, paymentMethod);
  await UserSettings.update({ stripeCustomerId: customerId }, { where: { userId } });
  return { customerId, created: true };
};

const getExistingCustomerId = async (userId) => {
  try {
    const userSettings = await UserSettings.findOne({ where: { userId: userId } });
    return (userSettings || {}).stripeCustomerId || null;
  } catch (error) {
    return null;
  }
};

const updateCustomerCard = async (userId, planId, amount, stripeCustomerId, paymentMethodId) => {
  try {
    const paymentMethod = await stripe.paymentMethods.attach(paymentMethodId, { customer: stripeCustomerId });
    await stripe.customers.update(stripeCustomerId, {
      invoice_settings: { default_payment_method: paymentMethodId }
    });
    let customerData = {
      customerId: stripeCustomerId,
    };
    await PaymentLog.insertPaymentLog(userId, planId, amount, {...customerData, ...paymentMethod.card});
    console.log('successfully inserted customer card data to payment log');
  } catch (err) {
    console.log('error when updating user card info', err);
    throw new BallotError({
      id: 'UPDATE_CUSTOMER_CARD',
      message: err,
      statusCode: 500
    });
  }
};

const create = async (userId, planId, amount, email, paymentMethod) => {
  const customer = await stripe.customers.create({
    email
  });
  await updateCustomerCard(userId, planId, amount, customer.id, paymentMethod);
  return customer.id;
};

const removeCustomerCard = async (userId) => {
  try {
    const customerId = await getExistingCustomerId(userId);
    if (!customerId) return;
    const customer = await stripe.customers.retrieve(customerId);
    if (!customer ||
      !customer.invoice_settings ||
      !customer.invoice_settings.default_payment_method) {
      return;
    }
    await stripe.paymentMethods.detach(customer.invoice_settings.default_payment_method);
    await PaymentLog.clearPaymentLogs(userId);
  } catch (error) {
    throw new BallotError({
      message: error,
      id: 'REMOVE_CUSTOMER_CARD',
      statusCode: 500
    });
  }
};

export default {
  getOrCreateCustomerId,
  getExistingCustomerId,
  updateCustomerCard,
  removeCustomerCard
};
