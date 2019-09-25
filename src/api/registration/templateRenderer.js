import controller from './controller';
import twilioController from '../../controllers/twilio/controller';
import PlanController from '../../controllers/plan/index';
import model from '../../controllers/model/template';

const modelCurry = base => (options = {}) => Object.assign(base, options);
const getTemplateModel = modelCurry(model.get());

let renderSignUpTemplate = (req, res) => {
  const basePath = process.env.API_ROOT;
  res.render('registration/signup', getTemplateModel({
    socialAuthLinks: JSON.stringify({
      google: `${basePath}api/v1/auth/google`,
      facebook: `${basePath}api/v1/auth/facebook`
    }),
    PPTLinks: JSON.stringify(model.getPPT()),
    recaptchaClientKey: process.env.GRECAPTCHA_CLIENT_KEY,
    environment: process.env.NODE_ENV
  }));
};

let renderPlansPage = (req, res) => {
  console.log('in rendering function');
  res.render('registration/signup-plans', getTemplateModel());
};

let renderPaymentPage = (req, res) => {
  // TODO: Generalize this, should request plans separately, not here
  PlanController.getPlans(plans => {
    if (plans) {
      res.render('registration/signup-payment', getTemplateModel({
        StripeKey: process.env.stripePublishableKey,
        plans
      }));
    } else {
      res.status(400).json({ error: 'error when getting this page, please try again' });
    }
  }, () => {
    res.status(400).json({ error: 'error when getting this page, please try again' });
  });

};

let renderSuccessPage = (req, res) => {
  res.render('registration/signup-success', getTemplateModel());
};

let renderPurchasePage = (req, res) => {
  res.render('registration/purchase-success', getTemplateModel());
};

let renderOnBoardingPage = (req, res) => {
  twilioController.getPhoneNumbersByAreaCode(null, 'US', (phoneList) => {
    res.render('registration/signup-onboarding', getTemplateModel({
      phoneList,
      PPTLinks: JSON.stringify(model.getPPT()),
      environment: process.env.NODE_ENV
    }));
  });
};

const renderEmailForm = (req, res) => {
  res.render('registration/signup-email', getTemplateModel());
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
