import twilioController from '../../controllers/twilio/controller';
import PlanController from '../../controllers/plan/index';
import model from '../../controllers/model/template';

const modelCurry = (base) => (options = {}) => Object.assign(base, options);
const getTemplateModel = modelCurry(model.get());

const getSignUpTemplate = (viewPath, custom = false) => (req, res) => {
  const basePath = process.env.API_ROOT;
  res.render(viewPath, getTemplateModel({
    socialAuthLinks: JSON.stringify({
      google: `${basePath}api/v1/auth/google`,
      facebook: `${basePath}api/v1/auth/facebook`,
    }),
    custom,
    PPTLinks: JSON.stringify(model.getPPT()),
    recaptchaClientKey: process.env.GRECAPTCHA_CLIENT_KEY,
  }));
};

const renderSignUpTemplate = getSignUpTemplate('registration/signup');

const renderAppSumoSignUpTemplate = getSignUpTemplate('registration/signup', true);

const renderSignUpTemplateV2 = getSignUpTemplate('registration/signup-v2');

const renderSignUpTemplateV3 = getSignUpTemplate('registration/signup-v3');

const renderPlansPage = (req, res) => {
  console.log('in rendering function');
  res.render('registration/signup-plans', getTemplateModel());
};

const renderPaymentPage = (req, res) => {
  // TODO: Generalize this, should request plans separately, not here
  PlanController.getPlans((plans) => {
    if (plans) {
      res.render('registration/signup-payment', getTemplateModel({
        StripeKey: process.env.stripePublishableKey,
        plans,
      }));
    } else {
      res.status(400).json({ error: 'error when getting this page, please try again' });
    }
  }, () => {
    res.status(400).json({ error: 'error when getting this page, please try again' });
  });
};

const renderSuccessPage = (req, res) => {
  res.render('registration/signup-success', getTemplateModel());
};

const renderPurchasePage = (req, res) => {
  res.render('registration/purchase-success', getTemplateModel());
};

const renderOnBoardingPage = (req, res) => {
  twilioController.getPhoneNumbersByAreaCode(null, 'US', null, (phoneList) => {
    res.render('registration/signup-onboarding', getTemplateModel({
      phoneList,
      PPTLinks: JSON.stringify(model.getPPT()),
    }));
  });
};

const renderEmailForm = (req, res) => {
  res.render('registration/signup-email', getTemplateModel());
};

export default {
  renderSignUpTemplate,
  renderAppSumoSignUpTemplate,
  renderPlansPage,
  renderPaymentPage,
  renderSuccessPage,
  renderPurchasePage,
  renderOnBoardingPage,
  renderEmailForm,
  renderSignUpTemplateV2,
  renderSignUpTemplateV3,
};
