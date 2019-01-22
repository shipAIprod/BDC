import Coupon from '../../controllers/payment/coupon';
import utils from '../../helpers/utils';
const stripe = require('stripe')(process.env.stripeSecretKey);
import PaymentLog from './createUpdate';

const doCharge = (userId, planId, amount, customerId, coupon, clb, errClb) => {
  Coupon.getDiscountedPrice({ coupon, amount }, (finalCost) => {
    create(userId, planId, finalCost, customerId, clb);
  });
};

let create = (userId, planId, amount, customerId, clb) => {
  stripe.charges.create({
    amount: Math.ceil(amount),
    currency: 'usd',
    customer: customerId,
  }, {
    idempotency_key: utils.uuidv4()
  }, (err, charge) => {
    if (err) {
      console.log('error in the charge', err);
      typeof clb === 'function' && clb(true);
    } else {
      let customerData = {
        customerId: charge.customer,
        cardId: charge.card.id,
        brand: charge.card.brand,
        last4: charge.card.last4,
        fingerprint: charge.card.fingerprint,
        expMonth: charge.card.expMonth,
        expYear: charge.card.expYear,
        chargeId: charge.id,
        status: (charge.status === 'paid') ? 'Completed' : 'Error'
      };
      PaymentLog.insertPaymentLog(userId, planId, amount / 100, customerData, (data) => {
        clb();
        console.log('successfully inserted customer card data to payment log for userId:', userId);
      });
    }
  });
};

export default {
  doCharge,
  create,
};
