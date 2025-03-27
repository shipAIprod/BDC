import twilioController from '../../controllers/twilio/controller';
import * as planLib from '../../lib/plans';
import * as templateLib from '../../lib/template';
import BallotError from '../../lib/errors/BallotError';

const modelCurry = (base) => (options = {}) => Object.assign(base, options);
const getTemplateModel = modelCurry(templateLib.getGeneralTemplateModel());

const getSignUpTemplate = (viewPath, custom = false) => (req, res) => {
  const basePath = process.env.API_ROOT;
  res.render(viewPath, getTemplateModel({
    socialAuthLinks: JSON.stringify({
      google: `${basePath}api/v1/auth/google`,
      facebook: `${basePath}api/v1/auth/facebook`,
      microsoft: `${basePath}api/v1/auth/microsoft`,
    }),
    custom,
    PPTLinks: JSON.stringify(templateLib.getPPTTemplateModel()),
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

const renderPaymentPage = async (req, res, next) => {
  try {
    const plans = await planLib.getPlans();
    if (!plans) {
      throw new BallotError({
        id: 'RENDER_PAYMENT_PAGE',
        message: 'error when getting this page, please try again',
        statusCode: 400
      });
    }

    res.render('registration/signup-payment', getTemplateModel({
      StripeKey: process.env.stripePublishableKey,
      plans,
    }));
  } catch (err) {
    next(err);
  }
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
      PPTLinks: JSON.stringify(templateLib.getPPTTemplateModel()),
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
