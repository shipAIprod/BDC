import controller from './controller';
import twilioController from '../../controllers/twilio/controller';
import PlanController from '../../controllers/plan/index';

const basePath = process.env.API_ROOT;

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
  PlanController.getPlans(plans => {
    if (plans) {
      res.render('registration/signup-payment', {
        basePath: process.env.API_ROOT,
        StripeKey: process.env.stripePublishableKey,
        plans
      });
    } else {
      res.status(400).json({ error: 'error when getting this page, please try again' });
    }
  }, () => {
    res.status(400).json({ error: 'error when getting this page, please try again' });
  });

};

let renderSuccessPage = (req, res) => {
  res.render('registration/signup-success', {
    basePath: process.env.API_ROOT
  });
};

let renderPurchasePage = (req, res) => {
  res.render('registration/purchase-success', {
    basePath: process.env.API_ROOT
  });
};

let renderOnBoardingPage = (req, res) => {
  twilioController.getPhoneNumbersByAreaCode(null, 'US', (phoneList) => {
    res.render('registration/signup-onboarding', {
      basePath: process.env.API_ROOT,
      phoneList
    });
  });
};

const renderEmailForm = (req, res) => {
  res.render('registration/signup-email', {
    basePath,
  });
};

export default {
  renderSignUpTemplate,
  renderPlansPage,
  renderPaymentPage,
  renderSuccessPage,
  renderPurchasePage,
  renderOnBoardingPage,
  renderEmailForm,
};
