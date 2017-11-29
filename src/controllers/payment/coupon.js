let stripe = require("stripe")(process.env.stripeSecretKey);

function get (coupon, callback) {
  stripe.coupons.retrieve(
    coupon,
    function(err, coupon) {
      callback(coupon);
    }
  );
}

export default {
  get
}
