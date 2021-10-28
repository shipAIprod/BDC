import { query as queryValidator } from 'express-validator';

import Coupon from '../../controllers/payment/coupon';

export const checkCoupon = [
  queryValidator('coupon').exists(),
  async (req, res, next) => {
    try {
      const { coupon: couponCode } = req.query;

      const coupon = await Coupon.get(couponCode);
      if (coupon && coupon.valid) {
        res.send({
          percent_off: coupon.percent_off,
          currency: coupon.currency,
          amount_off: coupon.amount_off
        });
      } else {
        res.send({});
      }
    } catch (err) {
      next(err);
    }
  }
];
