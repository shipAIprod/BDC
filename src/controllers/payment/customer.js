import Stripe from 'stripe';
import UserSettings from '../../models/user_settings';
import PaymentLog from './createUpdate';

let getOrCreateCustomerId = (userId, planId, amount, userEmail, paymentData, clb) => {
  getExistingCustomerId(userId, (stripeCustomerId) => {
    if (stripeCustomerId) {
      return clb(stripeCustomerId, false);
    }
    if (paymentData) {
      create(userId, planId, amount, userEmail, paymentData.id, (customerId) => {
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

let create = (userId, planId, amount, email, source, clb) => {
  let stripe = Stripe(process.env.stripeSecretKey);
  console.log(email, source);
  stripe.customers.create({
    email,
    source,
  }).then(function (customer) {
    PaymentLog.insertPaymentLog(userId, planId, amount, customer, (data) => {
      console.log('successfully inserted customer card data to payment log');
    });
    clb(customer.id);
  });
};

let updateCustomerCard = (userId, stripeCustomerId, token, succClb, errClb) => {
  let stripe = Stripe(process.env.stripeSecretKey);
  stripe.customers.createSource(stripeCustomerId, {
    source: token.id
  }, function(err, card) {
    if(err) {
      console.log('error adding new card', err);
      errClb({error: 'Error adding new card'});
    }
    console.log('Successfully created', card);
    stripe.customers.update(stripeCustomerId, {
      default_source: card.id
    }, function(err, customer) {
      if(err) {
        console.log('error when updating user card info', err);
        errClb({error: 'error when updating user card info'});
      }
      PaymentLog.updatePaymentLog(userId, customer, (data) => {
        console.log('successfully updated customer card data in payment log');
    });
      succClb({});
    });
  })
};

export default {
  getOrCreateCustomerId,
  getExistingCustomerId,
  updateCustomerCard,
}
