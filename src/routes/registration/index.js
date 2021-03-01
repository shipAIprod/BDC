import express from 'express';
import templateRendererApi from '../../api/template-renderer';
import registrationApi from '../../api/registration';
import create from '../../api/poll/create';
import authApi from '../../api/auth';
import * as userApi from '../../api/users';
import resourceLimitController from '../../controllers/responseLimit';
import * as appsumoController from '../../controllers/appsumo';

const router = express.Router();

router.post('/createUser', [
  registrationApi.reCaptchaVerify,
  userApi.create,
  registrationApi.giveInitialAccountName,
  userApi.setEventCode,
  registrationApi.setDefaultTemplates,
  registrationApi.setInitialTours,
  registrationApi.giveInitialPlan,
  resourceLimitController.setPlanResponseLimit,
  userApi.saveUserInfo,
  registrationApi.insertUserSettings,
  registrationApi.insertEndpointSettings,
  registrationApi.insertDefaultFeatures,
  registrationApi.addDefaultView,
  registrationApi.checkForSpecialCodes,
  appsumoController.applyAppSumoPlan,
  create.gatherDemoWebPollData,
  create.prepareData,
  create.createPoll(),
  authApi.login
]);
router.get('/signup', templateRendererApi.renderSignUpTemplate);
router.get('/appsumo/:code', templateRendererApi.renderAppSumoSignUpTemplate);
router.get('/signup-plans', templateRendererApi.renderPlansPage);
router.get('/signup-payment', templateRendererApi.renderPaymentPage);
router.get('/signup-success', templateRendererApi.renderSuccessPage);
router.get('/purchase-success', templateRendererApi.renderPurchasePage);
router.get('/upgrade', templateRendererApi.renderPaymentPage);
router.get('/plan', registrationApi.getPlan);
router.get('/plans', registrationApi.getPlans);
router.get('/check-coupon', registrationApi.checkCoupon);
router.put('/changePlan', registrationApi.changePlan);
router.put('/unsubscribePlan', registrationApi.unsubscribePlan);
router.put('/updateCardInfo',  registrationApi.validateCardParameters, registrationApi.updateUserCardInfo);
router.get('/available-phone-numbers', registrationApi.getPhoneNumbers);
router.put('/changePhoneNumber',
  registrationApi.changePhoneNumber,
  registrationApi.updateUser
);
router.put('/change-account-email', userApi.changeAccountEmail);
router.get('/signup-email', templateRendererApi.renderEmailForm);

module.exports = router;
