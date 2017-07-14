let stripe = require("stripe")("sk_test_GbCK3jYIUQe5uAXZBhdeOarW");

function get (coupon, callback) {
  stripe.coupons.retrieve(
    coupon,
    function(err, coupon) {
      typeof callback === 'function' && callback(coupon);
    }
  );
}

export default {
  get
}
