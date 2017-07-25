import Coupon from '../../controllers/payment/coupon';
let stripe = require("stripe")(process.env.stripeSecretKey);

let doCharge = (amount, customer, coupon, clb, errClb) => {
  if (coupon) {
    Coupon.get(coupon, (returnedCoupon) => {
      if (returnedCoupon && returnedCoupon.percent_off) {
        amount = amount - (amount*returnedCoupon.percent_off)/100;
        amount = +amount.toFixed(2);
      }
      create(amount, customer, clb);
    });
  } else {
    create(amount, customer, clb);
  }
};

let create = (amount, customer, clb) => {
  stripe.charges.create({
    amount,
    currency: "usd",
    customer,
  }, function(err, charge) {
    console.log(charge);
    clb();
    console.log('error in the charge', err);
  });
};

export default {
  doCharge,
  create
}
