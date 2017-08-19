import Coupon from '../../controllers/payment/coupon';
const stripe = require('stripe')(process.env.stripeSecretKey);
import PaymentLog from './createUpdate';

const doCharge = (userId, planId, amount, customerId, coupon, clb, errClb) => {
  if (coupon) {
    Coupon.get(coupon, (returnedCoupon) => {
      if (returnedCoupon && returnedCoupon.percent_off) {
        amount -= (amount * returnedCoupon.percent_off) / 100;
      } else if (returnedCoupon && returnedCoupon.amount_off) {
        amount -= returnedCoupon.amount_off;
      }
      amount = +amount.toFixed(2);
      create(userId, planId, amount * 100, customerId, clb);
    });
  } else {
    create(userId, planId, amount * 100, customerId, clb);
  }
};

let create = (userId, planId, amount, customerId, clb, errClb) => {
  stripe.charges.create({
    amount,
    currency: 'usd',
    customer: customerId,
  }, (err, charge) => {
    console.log(charge);
    if (err) {
      console.log('error in the charge', err);
      typeof errClb === 'function' && errClb();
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
        typeof clb === 'function' && clb();
        console.log('successfully inserted customer card data to payment log');
      });
    }
  });
};

export default {
  doCharge,
  create,
};
