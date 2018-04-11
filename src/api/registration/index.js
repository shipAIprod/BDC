import express from 'express';
import templateRenderer from './templateRenderer';
import controller from './controller';
import {login} from '../auth/auth.controller';
import * as userController from '../users/users.controller';
// import * as controller from './auth.controller';
import resourceLimitController from '../../controllers/responseLimit/index';

const router = express.Router();

router.post('/createUser', [userController.create, controller.giveInitialAccountName, controller.setDefaultTemplates,
  controller.giveInitialPlan, resourceLimitController.insertInitialPlanResponseLimit, controller.insertUserSettings, controller.addDefaultView, login]);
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
router.get('/checkAccountName', controller.checkAccountName);
router.put('/changePlan', controller.changePlan);
router.put('/updateCardInfo', controller.updateUserCardInfo);
router.get('/available-phone-numbers', controller.getPhoneNumbers);
router.put('/changePhoneNumber', controller.changePhoneNumber, controller.updateUser);
router.put('/changeEventDate', controller.changeEventDate);
router.put('/changeAccountName', controller.updateUser, (req, res) => {
  res.send({});
});
router.put('/chnage-account-email', userController.changeAccountEmail);
router.get('/signup-email', templateRenderer.renderEmailForm);
// router.post('/plans', controller.getPlans);
// router.delete('/', controller.logout);

module.exports = router;
