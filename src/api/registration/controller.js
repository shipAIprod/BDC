import Plan from '../../models/plan';
import Limit from '../../models/limit';
import PlanLimit from '../../models/plan_limit';
import UserUpdate from '../../controllers/user/update';
let stripe = require("stripe")("sk_test_GbCK3jYIUQe5uAXZBhdeOarW");
import twilioController from '../../controllers/twilio/controller'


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
  Plan.findAll()
    .then(planList => {
      // if (planList) {
        res.send(planList);
      // }
    }).catch(err => {
      console.log(err);
      return res.status(400).json({ error: 'error when getting plans list'});
  });
};

let checkCoupon = (req, res) => {
  let coupon = req.body.coupon;


};

let changePlan = (req, res) => {
  let paymentData = req.body.paymentData;

  if (paymentData && paymentData.id) {
    createCustomer('asd@asda.asd', paymentData.id, (customerId) => {
      createCharge('20000', customerId, () => {
        res.send({});
      });
    });
  } else {
    res.status(400).json({error: 'no payment data provided'});
  }
  // res.send();
};

let createCustomer = (email, source, clb) => {
  stripe.customers.create({
    email,
    source,
  }).then(function (customer) {
    clb(customer.id);
  });
};

let createCharge = (amount, customer, clb) => {
  stripe.charges.create({
    amount,
    currency: "usd",
    customer,
  }, function(err, charge) {
    clb();
    console.log('error in the charge', err);
    // asynchronously called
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
