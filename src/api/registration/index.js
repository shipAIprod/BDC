import express from 'express';
import templateRenderer from './templateRenderer';
import controller from './controller';
import {login} from '../auth/auth.controller';
import * as userController from '../users/users.controller';
// import * as controller from './auth.controller';
import resourceLimitController from '../../controllers/responseLimit/index';

const router = express.Router();

router.post('/createUser', [
  controller.reCaptchaVerify,
  userController.create,
  controller.giveInitialAccountName,
  userController.setEventCode,
  controller.setDefaultTemplates,
  controller.setInitialTours,
  controller.giveInitialPlan,
  resourceLimitController.insertInitialPlanResponseLimit,
  controller.insertUserSettings,
  controller.insertEndpointSettings,
  controller.addDefaultView,
  login
]);
router.get('/signup', templateRenderer.renderSignUpTemplate);
router.get('/signup-plans', templateRenderer.renderPlansPage);
router.get('/signup-payment', templateRenderer.renderPaymentPage);
router.get('/signup-success', templateRenderer.renderSuccessPage);
router.get('/purchase-success', templateRenderer.renderPurchasePage);
router.get('/signup-onboarding', templateRenderer.renderOnBoardingPage);
router.get('/upgrade', templateRenderer.renderPaymentPage);
router.get('/plan', controller.getPlan);
router.get('/plans', controller.getPlans);
router.get('/check-coupon', controller.checkCoupon);
router.put('/changePlan', controller.changePlan);
router.put('/unsubscribePlan', controller.unsubscribePlan);
router.put('/updateCardInfo',  controller.validateCardParameters, controller.updateUserCardInfo);
router.get('/available-phone-numbers', controller.getPhoneNumbers);
router.put('/changePhoneNumber', controller.changePhoneNumber, controller.updateUser);
router.put('/change-account-email', userController.changeAccountEmail);
router.get('/signup-email', templateRenderer.renderEmailForm);

module.exports = router;
