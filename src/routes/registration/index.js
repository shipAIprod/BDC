import express from 'express';

import templateRendererApi from '../../api/template-renderer';
import registrationApi from '../../api/registration';
import authApi from '../../api/auth';
import * as userApi from '../../api/users';
import * as planApi from '../../api/plans';
import * as couponApi from '../../api/coupon';
import * as appsumoController from '../../api/appsumo';
import * as pollApi from '../../api/poll';

const router = express.Router();

router.post('/createUser', [
  registrationApi.reCaptchaVerify,
  userApi.create,
  registrationApi.giveInitialAccountName,
  userApi.setEventCode,
  registrationApi.setDefaultTemplates,
  registrationApi.setInitialTours,
  registrationApi.giveInitialPlan,
  planApi.setPlanResponseLimit,
  userApi.saveUserInfo,
  registrationApi.insertUserSettings,
  registrationApi.insertChatSettings,
  registrationApi.insertEndpointSettings,
  registrationApi.insertDefaultFeatures,
  registrationApi.addDefaultView,
  registrationApi.checkForSpecialCodes,
  appsumoController.applyAppSumoPlan,
  pollApi.create.gatherDemoWebPollData,
  pollApi.create.prepareData,
  pollApi.create.createPoll,
  userApi.sendVerificationEmail,
]);
router.get('/signup', templateRendererApi.renderSignUpTemplate);
router.get('/verify', userApi.verifyUser);
router.post('/resendValidation', userApi.sendVerificationEmail);
router.post('/sendVerificationReminder', userApi.sendVerificationReminderEmail);
router.post(
  '/scheduled/sendVerificationReminders',
  userApi.isUserDeletionAuthTokenValid,
  userApi.sendScheduledVerificationReminders,
);
router.get(
  '/scheduled/sendVerificationReminders',
  userApi.isUserDeletionAuthTokenValid,
  userApi.sendScheduledVerificationReminders,
);
router.get('/appsumo/:code', templateRendererApi.renderAppSumoSignUpTemplate);
router.get('/signup-plans', templateRendererApi.renderPlansPage);
router.get('/signup-payment', templateRendererApi.renderPaymentPage);
router.get('/signup-success', templateRendererApi.renderSuccessPage);
router.get('/purchase-success', templateRendererApi.renderPurchasePage);
router.get('/upgrade', templateRendererApi.renderPaymentPage);
router.get('/plan', planApi.getPlan);
router.get('/plans', planApi.getPlans);
router.get('/check-coupon', couponApi.checkCoupon);
router.put('/changePlan', planApi.changePlan);
router.put('/unsubscribePlan', registrationApi.unsubscribePlan);
router.put(
  '/updateCardInfo',
  registrationApi.validateCardParameters,
  registrationApi.updateUserCardInfo,
);
router.get('/available-phone-numbers', registrationApi.getPhoneNumbers);
router.put('/changePhoneNumber', registrationApi.changePhoneNumber, registrationApi.updateUser);
router.put('/change-account-email', userApi.changeAccountEmail);
router.get('/signup-email', templateRendererApi.renderEmailForm);

export default router;
