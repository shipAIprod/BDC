import Plan from '../../models/plan';
import Limit from '../../models/limit';
import PlanLimit from '../../models/plan_limit';
let stripe = require("stripe")("sk_test_GbCK3jYIUQe5uAXZBhdeOarW");


let checkForPlan = (req, res) => {
  let planId = req.query.planId;
  if (planId) {
    res.redirect('signup-payment?planId=' + planId);
  } else {
    res.redirect('signup-plans');
  }
};

let getPlans = (req, res) => {
  Plan.findAll({include: [
    {model: PlanLimit, include: Limit}]})
    .then(planList => {
      // if (planList) {
        res.send(planList);
      // }
    }).catch(err => {
      console.log(err);
      return res.status(400).json({ error: 'error when getting plans list'});
  });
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
    console.log('carge data', charge);
    // asynchronously called
  });
};

export default {
  checkForPlan,
  getPlans,
  changePlan
}
