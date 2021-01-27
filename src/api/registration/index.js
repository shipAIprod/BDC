import express from 'express';
import templateRenderer from './templateRenderer';
import controller from './controller';
import create from '../poll/create';
import { login } from '../auth/auth.controller';
import * as userApi from '../users';
import resourceLimitController from '../../controllers/responseLimit';
import * as appsumoController from '../../controllers/appsumo';

const router = express.Router();

router.post('/createUser', [
  controller.reCaptchaVerify,
  userApi.create,
  controller.giveInitialAccountName,
  userApi.setEventCode,
  controller.setDefaultTemplates,
  controller.setInitialTours,
  controller.giveInitialPlan,
  resourceLimitController.setPlanResponseLimit,
  userApi.saveUserInfo,
  controller.insertUserSettings,
  controller.insertEndpointSettings,
  controller.insertDefaultFeatures,
  controller.addDefaultView,
  controller.checkForSpecialCodes,
  appsumoController.applyAppSumoPlan,
  create.gatherDemoWebPollData,
  create.prepareData,
  create.createPoll(),
  login
]);
router.get('/signup', templateRenderer.renderSignUpTemplate);
router.get('/appsumo/:code', templateRenderer.renderAppSumoSignUpTemplate);
router.get('/signup-plans', templateRenderer.renderPlansPage);
router.get('/signup-payment', templateRenderer.renderPaymentPage);
router.get('/signup-success', templateRenderer.renderSuccessPage);
router.get('/purchase-success', templateRenderer.renderPurchasePage);
router.get('/upgrade', templateRenderer.renderPaymentPage);
router.get('/plan', controller.getPlan);
router.get('/plans', controller.getPlans);
router.get('/check-coupon', controller.checkCoupon);
router.put('/changePlan', controller.changePlan);
router.put('/unsubscribePlan', controller.unsubscribePlan);
router.put('/updateCardInfo',  controller.validateCardParameters, controller.updateUserCardInfo);
router.get('/available-phone-numbers', controller.getPhoneNumbers);
router.put('/changePhoneNumber',
  controller.changePhoneNumber,
  controller.updateUser
);
router.put('/change-account-email', userApi.changeAccountEmail);
router.get('/signup-email', templateRenderer.renderEmailForm);

module.exports = router;
