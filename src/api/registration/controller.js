import Plan from '../../models/plan';
import Limit from '../../models/limit';
import PlanLimit from '../../models/plan_limit';
import Coupon from '../../controllers/payment/coupon';
import UserUpdate from '../../controllers/user/update';
import twilioController from '../../controllers/twilio/controller';
import Customer from '../../controllers/payment/customer';
import Charge from '../../controllers/payment/charge';
import PlanController from '../../controllers/plan/index';


let getPlan = (planId, callback) => {
  let queryParams = {};
  if (planId) {
    queryParams = {
      where: {
        id: planId
      }
    }
  } else {
    queryParams = {
      where: {
        price: 0
      }
    }
  }
  Plan.findOne(queryParams)
    .then(plan => {
      callback(plan);
    }).catch(err => {
    // callback(null);
    console.log(err);
  });
};

let getPlans = (req, res) => {
  PlanController.getPlans(planList => {
    res.send(planList);
  }, () => {
    return res.status(400).json({ error: 'error when getting plans list'});
  });
};

let checkCoupon = (req, res) => {
  if (!req.query.coupon) {
    return res.status(400).json({ error: 'Missing parameter: please add coupon to the request'});
  }
  Coupon.get(req.query.coupon, (coupon) => {
    console.log('coupon', coupon);
    if (coupon) {
      res.send({
        percent_off: coupon.percent_off,
        currency: coupon.currency,
        amount_off: coupon.amount_off
      });
    } else {
      res.status(404).json({ error: 'Wrong coupon'});
    }
  });
};

let changePlan = (req, res) => {

  const paymentData = req.body.paymentData;
  const userId = req.user.id;
  const coupon = req.body.coupon;
  const planId = req.body.planId;
  PlanController.getPlanById(planId, (plan) => {
    if (plan.price === 0) {
      return UserUpdate(userId, ['planId'], [plan.id], () => {
        res.send({});
      }, () => {
        res.status(400).json({error: 'User plan was not changed'});
      });
    }

    let amount = plan.price*100;
    if (paymentData && paymentData.id) {
      // check if customer doesn't exist
      // save customer data in the db
      Customer.create('asd@asdasd.asd', paymentData.id, (customerId) => {
        Charge.doCharge(amount, customerId, coupon, () => {
          UserUpdate(userId, ['planId'], [plan.id], () => {
            res.send({});
          }, () => {
            res.status(400).json({error: 'User plan was not changed'});
          });
        }, () => {
          res.status(400).json({error: 'User plan was not changed'});
        });

      });
    } else {
      res.status(400).json({error: 'no payment data provided'});
    }

  }, () => {
    res.status(400).json({error: "selected plan doesn't exist"});
  });

};

let getPhoneNumbers = (req, res) => {
  let areaCode = req.query.areaCode;
  twilioController.getPhoneNumbersByAreCode(areaCode, (list) => {
    res.send(list);
  });
};

let changePhoneNumber = (req, res) => {
  if (req.body && req.body.phoneNumber)
  twilioController.buyPhoneNumber(req.body.phoneNumber, () => {
    res.send({});
  });
};

let updateUser = (req, res, next) => {
  const fieldsToChange = ['accountName', 'phoneNumber', 'planId'];
  if (req.user && req.body) {
    for(const key in req.body) {
      if (fieldsToChange.indexOf(key) !== -1) {
        UserUpdate(req.user.id, [key], [req.body[key]], () => {
          next();
        }, (err) => {
          console.log(err);
          res.status(400).json({ error: 'user was not updated'});
        });
      }
    }
  }
};


export default {
  getPlans,
  getPlan,
  changePlan,
  getPhoneNumbers,
  checkCoupon,
  changePhoneNumber,
  updateUser
}
