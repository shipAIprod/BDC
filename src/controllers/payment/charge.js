import Coupon from '../../controllers/payment/coupon';
const stripe = require('stripe')(process.env.stripeSecretKey);

const doCharge = (amount, customerId, coupon, clb, errClb) => {
  if (coupon) {
    Coupon.get(coupon, (returnedCoupon) => {
      if (returnedCoupon && returnedCoupon.percent_off) {
        amount -= (amount * returnedCoupon.percent_off) / 100;
      } else if (returnedCoupon && returnedCoupon.amount_off) {
        amount -= returnedCoupon.amount_off;
      }
      amount = +amount.toFixed(2);
      create(amount * 100, customerId, clb);
    });
  } else {
    create(amount * 100, customerId, clb);
  }
};

let create = (amount, customerId, clb) => {
  stripe.charges.create({
    amount,
    currency: 'usd',
    customer: customerId,
  }, (err, charge) => {
    console.log(charge);
    clb();
    console.log('error in the charge', err);
  });
};

export default {
  doCharge,
  create,
};
