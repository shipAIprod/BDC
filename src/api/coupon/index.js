import Coupon from '../../controllers/payment/coupon';
import BallotError from '../../lib/errors/BallotError';

export const checkCoupon = async (req, res, next) => {
  const ERROR_ID = 'CHECK_COUPON';
  try {
    const { coupon: couponCode } = req.query;
    if (!couponCode) {
      throw new BallotError({
        id: ERROR_ID,
        message: 'Missing parameter: please add coupon to the request',
        statusCode: 400,
      });
    }

    const coupon = await Coupon.get(couponCode);
    if (coupon && coupon.valid) {
      res.send({
        percent_off: coupon.percent_off,
        currency: coupon.currency,
        amount_off: coupon.amount_off,
      });
    } else {
      res.send({});
    }
  } catch (err) {
    next(err);
  }
};
