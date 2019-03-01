let stripe = require("stripe")(process.env.stripeSecretKey);

function get (coupon, callback) {
  if(!coupon) {
    return callback(null);
  }
  stripe.coupons.retrieve(
    coupon,
    function(err, coupon) {
      callback(coupon);
    }
  );
}

function getDiscountedPrice ({ coupon, amount }, callback) {
  get(coupon, (couponData) => {
    if (couponData) {
      if(couponData.percent_off) {
        amount -= (amount * couponData.percent_off) / 100;
      } else if(couponData.amount_off) {
        amount -= couponData.amount_off / 100;
      }
    }
    callback((+amount.toFixed(2)) * 100);
  });
}

export default {
  get,
  getDiscountedPrice
};
