import Stripe from 'stripe';
import UserSettings from '../../models/user_settings';
import PaymentLog from './createUpdate';

const stripe = Stripe(process.env.stripeSecretKey);

const getOrCreateCustomerId = async (userId, planId, amount, userEmail, paymentMethod) => {
  try {
    const stripeCustomerId = await getExistingCustomerId(userId);
    if (stripeCustomerId) {
      return { customerId: stripeCustomerId, created: false };
    }
    if (!paymentMethod) return { customerId: null };
    const customerId = await create(userId, planId, amount, userEmail, paymentMethod);
    if (!customerId) return { customerId: null };
    await UserSettings.update({ stripeCustomerId: customerId }, { where: { userId } });
    return { customerId, created: true };
  } catch (error) {
    console.log('error in getOrCreateCustomerId', error);
    return { customerId: null };
  }
};

const getExistingCustomerId = async (userId) => {
  try {
    const userSettings = await UserSettings.findOne({ where: { userId: userId } });
    return (userSettings) ? userSettings.stripeCustomerId : null;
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
  } catch (error) {
    console.log('error when updating user card info', error);
    throw new Error('error when updating user card info');
  }
};

const create = async (userId, planId, amount, email, paymentMethod) => {
  try {
    const customer = await stripe.customers.create({
      email
    });
    await updateCustomerCard(userId, planId, amount, customer.id, paymentMethod);
    return customer.id;
  } catch (error) {
    console.log('Error while creating customer', error);
    return null;
  }

};

const removeCustomerCard = async (userId, cb) => {
  try {
    const customerId = await getExistingCustomerId(userId);
    if (!customerId) return cb(null);
    const customer = await stripe.customers.retrieve(customerId);
    if (!customer ||
      !customer.invoice_settings ||
      !customer.invoice_settings.default_payment_method) {
      return cb(null);
    }
    await stripe.paymentMethods.detach(customer.invoice_settings.default_payment_method);
    await PaymentLog.clearPaymentLogs(userId);
    cb(null);
  } catch (error) {
    cb(error);
  }
};

export default {
  getOrCreateCustomerId,
  getExistingCustomerId,
  updateCustomerCard,
  removeCustomerCard
};
