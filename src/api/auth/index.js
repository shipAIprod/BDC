import express from 'express';
import passport from 'passport';
import * as controller from './auth.controller';
import * as userController from '../users/users.controller';
import registrationController from '../registration/controller';
import resourceLimitController from '../../controllers/responseLimit';

const router = express.Router();

router.post('/', controller.login);
router.delete('/', controller.logout);
router.get('/facebook', (req, res, next) => {
  const { type, planId } = req.query;
  const callbackURL = `${process.env.FACEBOOK_CALLBACK_URL}?type=${type}${planId ? '&planId=' + planId : ''}`;
  passport.authenticate('facebook', {
    callbackURL,
    scope: 'email',
    session: false,
  })(req, res, next);
});

router.get('/facebook/callback',
  (req, res, next) => {
    const { type, planId } = req.query;
    const callbackURL = `${process.env.FACEBOOK_CALLBACK_URL}?type=${type}${planId ? '&planId=' + planId : ''}`;
    passport.authenticate('facebook', {
      callbackURL,
      session: false,
    })(req, res, next);
  },
  controller.addSocialProfileToBody,
  userController.create,
  registrationController.giveInitialAccountName,
  registrationController.setDefaultTemplates,
  registrationController.giveInitialPlan,
  resourceLimitController.insertInitialPlanResponseLimit,
  registrationController.insertUserSettings,
  registrationController.addDefaultView,
  controller.facebookCallback,
);

module.exports = router;
