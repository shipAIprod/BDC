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
  passport.authenticate('facebook', {
    scope: 'email',
    session: false,
    callbackURL: `${process.env.FACEBOOK_CALLBACK_URL}?type=${req.query.type}`,
  })(req, res, next);
});

router.get('/facebook/callback',
  (req, res, next) => {
    passport.authenticate('facebook', {
      session: false,
      callbackURL: `${process.env.FACEBOOK_CALLBACK_URL}?type=${req.query.type}`,
    })(req, res, next);
  },
  userController.checkSocialUser,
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
