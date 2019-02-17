import Stripe from 'stripe';
import UserSettings from '../../models/user_settings';
import PaymentLog from './createUpdate';

const stripe = Stripe(process.env.stripeSecretKey);

const getOrCreateCustomerId = (userId, planId, amount, userEmail, paymentData, clb) => {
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
      });
    } else {
      return clb(null);
    }
  });
};

const getExistingCustomerId = (userId, clb) => {
  UserSettings.findOne({where: {userId: userId}})
  .then((userSettings) => {
    if (userSettings) return clb(userSettings.stripeCustomerId);
    clb(null);
  }).catch(err => {
    console.log('error getting user', err);
    clb(null);
  });
};

const create = (userId, planId, amount, email, source, clb) => {

  console.log(email, source);
  stripe.customers.create({
    email,
    source,
  }).then(function (customer) {
    if(!customer.cards ||
       !customer.cards.data ||
       !customer.cards.data.length) {
      customer.cards = {
        data: [
          {
            id: null,
            brand: null,
            last4: null,
            fingerprint: null,
            exp_month: null,
            exp_year: null
          }
        ]
      };
    }
    let customerData = {
      customerId: customer.id,
      cardId: customer.cards.data[0].id,
      brand: customer.cards.data[0].brand,
      last4: customer.cards.data[0].last4,
      fingerprint: customer.cards.data[0].fingerprint,
      expMonth: customer.cards.data[0].exp_month,
      expYear: customer.cards.data[0].exp_year
    };
    PaymentLog.insertPaymentLog(userId, planId, amount, customerData, (data) => {
      clb(customer.id);
      console.log('successfully inserted customer card data to payment log');
    });
  });
};

const updateCustomerCard = (userId, planId, amount, stripeCustomerId, token, succClb, errClb) => {
  stripe.customers.createSource(stripeCustomerId, {
    source: token.id
  }, function(err, card) {
    if (err) {
      console.log('error adding new card', err);
      errClb({error: 'Error adding new card'});
      return;
    }
    console.log('Successfully created', card);
    stripe.customers.update(stripeCustomerId, {
      default_source: card.id
    }, function(err, customer) {
      if (err) {
        console.log('error when updating user card info', err);
        errClb({error: 'error when updating user card info'});
        return;
      }
      let customerData = {
        customerId: customer.id,
        cardId: customer.cards.data[0].id,
        brand: customer.cards.data[0].brand,
        last4: customer.cards.data[0].last4,
        fingerprint: customer.cards.data[0].fingerprint,
        expMonth: customer.cards.data[0].exp_month,
        expYear: customer.cards.data[0].exp_year
      };
      PaymentLog.insertPaymentLog(userId, planId, amount, customerData, (data) => {
        succClb({});
        console.log('successfully updated customer card data in payment log');
      });
    });
  });
};

const removeCustomerCard = (userId, cb) => {
  getExistingCustomerId(userId, (customerId) => {
    if(!customerId) return cb(null);
    stripe.customers.retrieve(customerId,
      function(err, customer) {
        if(err) {
          return cb(err);
        }
        if(!customer ||
           customer.deleted ||
           !customer.default_source) {
          return cb(null);
        }
        stripe.customers.deleteSource(
          customerId,
          customer.default_source,
          async (err, source) => {
            if(err) {
              return cb(err);
            }
            try {
              await PaymentLog.clearPaymentLogs(userId);
              cb(null);
            } catch (err) {
              cb(err);
            }
          }
        );
      }
    );
  });
};

export default {
  getOrCreateCustomerId,
  getExistingCustomerId,
  updateCustomerCard,
  removeCustomerCard
};
