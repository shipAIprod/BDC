import controller from './controller';
import twilioController from '../../controllers/twilio/controller'

let renderSignUpTemplate = (req, res) => {
  res.render('registration/signup', {
    basePath: process.env.API_ROOT
  });
};

let renderPlansPage = (req, res) => {
  console.log('in rendering function');
  res.render('registration/signup-plans', {
    basePath: process.env.API_ROOT
  });
};

let renderPaymentPage = (req, res) => {
  controller.getPlan(req.query.planId, plan => {
    if (plan) {
      res.render('registration/signup-payment', {
        basePath: process.env.API_ROOT,
        plan
      });
    } else {
      res.status(400).json({ error: 'error when getting this page, please try again'});
    }
  });

};

let renderSuccessPage = (req, res) => {
  res.render('registration/signup-success', {
    basePath: process.env.API_ROOT
  });
};

let renderOnBoardingPage = (req, res) => {
  twilioController.getPhoneNumbersByAreCode(null, (phoneList) => {
    res.render('registration/signup-onboarding', {
      basePath: process.env.API_ROOT,
      phoneList
    });
  });

};

export default {
  renderSignUpTemplate,
  renderPlansPage,
  renderPaymentPage,
  renderSuccessPage,
  renderOnBoardingPage,
}

