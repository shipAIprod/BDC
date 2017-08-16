import Stripe from 'stripe';
import UserSettings from '../../models/user_settings';

let getOrCreateCustomerId = (userId, userEmail, paymentData, clb) => {
  getExistingCustomerId(userId, (stripeCustomerId) => {
    if (stripeCustomerId) {
      return clb(stripeCustomerId, false);
    }
    if (paymentData) {
      create(userEmail, paymentData.id, (customerId) => {
        if (!customerId) return clb(null);
        UserSettings.update({stripeCustomerId: customerId}, {where: {userId}}).then ( () => {
          return clb(customerId, true);
        }).catch(err => {
          console.log("error when updating user's customer id settings", err);
          clb(null);
        });
      })
    } else {
      return clb(null);
    }
  })
};

let getExistingCustomerId = (userId, clb) => {
  UserSettings.findOne({where: {userId: userId}})
  .then((userSettings) => {
    if (userSettings) return clb(userSettings.stripeCustomerId);
    clb(null)
  }).catch(err => {
    console.log('error getting user', err);
    clb(null);
  });
};

let create = (email, source, clb) => {
  let stripe = Stripe(process.env.stripeSecretKey);
  console.log(email, source);
  stripe.customers.create({
    email,
    source,
  }).then(function (customer) {
    clb(customer.id);
  });
};

export default {
  getOrCreateCustomerId,
  getExistingCustomerId,
}
