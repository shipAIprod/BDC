//@Todo remove this (deprecated)
import Coupon from '../../controllers/payment/coupon';
import utils from '../../helpers/utils';
const stripe = require('stripe')(process.env.stripeSecretKey);
import PaymentLog from './createUpdate';

const doCharge = (userId, plan, customerId, coupon, clb, errClb) => {
  Coupon.getDiscountedPrice({ coupon, amount: plan.price }, (finalCost) => {
    create(userId, plan, Math.ceil(finalCost), customerId, clb);
  });
};

let create = (userId, plan, amount, customerId, clb) => {
  stripe.charges.create({
    amount,
    currency: 'usd',
    customer: customerId,
    metadata: {
      planName: `[${plan.name}][${plan.location}][${plan.userStatus}][${plan.length}]`,
      discount: ((plan.price - (amount / 100)) / plan.price * 100).toFixed(2)
    }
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
      PaymentLog.insertPaymentLog(userId, plan.id, amount / 100, customerData, (data) => {
        clb();
        console.log('successfully inserted customer card data to payment log for userId:', userId);
      });
    }
  });
};

export default {
  doCharge
};
