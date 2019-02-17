import PaymentLog from '../../models/payment_log';

const insertPaymentLog = (userId, planId, amount, customer, callback) => {
  PaymentLog.build({
    userId,
    planId,
    amount,
    chargeId: customer.chargeId || null,
    customerId: customer.customerId,
    cardId: customer.cardId,
    brand: customer.brand,
    last4: customer.last4,
    fingerprint: customer.fingerprint,
    expMonth: customer.expMonth,
    expYear: customer.expYear,
    status: customer.status || null
  }).save().then((data) => {
    console.log('successfully inserted payment log ');
    callback(data);
  });
};

const updatePaymentLog = (userId, customer, callback) => {
  PaymentLog.update({
    cardId: customer.cards.data[0].id,
    brand: customer.cards.data[0].brand,
    last4: customer.cards.data[0].last4,
    fingerprint: customer.cards.data[0].fingerprint,
    expMonth: customer.cards.data[0].exp_month,
    expYear: customer.cards.data[0].exp_year,
  }, {
    where: {
      userId
    }
  })
  .then(updatedPaymentLog => {
    console.log('Payment log successfully updated');
    callback(updatedPaymentLog);
  }).catch(err => {
    console.log('error while updating payment log', err);
    callback({error: 'initial account name is not set'});
  });
};

const clearPaymentLogs = async (userId) =>
  await PaymentLog.destroy({
    where: {
      userId
    }
  }).catch();

export default {
  insertPaymentLog,
  updatePaymentLog,
  clearPaymentLogs
};
