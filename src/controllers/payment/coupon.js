let stripe = require("stripe")(process.env.stripeSecretKey);

const get = (coupon) => !coupon ? Promise.reject('No Coupon') : stripe.coupons.retrieve(coupon);

const getDiscountedPrice = async ({ coupon, amount }) => {
  try {
    const couponData = await get(coupon);
    if (couponData) {
      amount -= (couponData.percent_off) ? (amount * couponData.percent_off) / 100 : couponData.amount_off / 100;
    }
  } finally {
    return (+amount.toFixed(2)) * 100;
  }
};

export default {
  get,
  getDiscountedPrice
};
