import express from 'express';
import templateRenderer from './templateRenderer';
import controller from './controller'
import * as userController from '../users/users.controller';
// import * as controller from './auth.controller';

const router = express.Router();

router.post('/createUser', [userController.create, controller.checkForPlan]);
router.get('/signup', templateRenderer.renderSignUpTemplate);
router.get('/signup-plans', templateRenderer.renderPlansPage);
router.get('/signup-payment', templateRenderer.renderPaymentPage);
router.get('/signup-success', templateRenderer.renderSuccessPage);
router.get('/signup-onboarding', templateRenderer.renderOnBoardingPage);
router.get('/plans', controller.getPlans);
router.put('/changePlan', controller.changePlan);
// router.post('/plans', controller.getPlans);
// router.delete('/', controller.logout);

module.exports = router;
