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

router.get('/facebook/callback', (req, res, next) => {
    passport.authenticate('facebook', {
      session: false,
      callbackURL: `${process.env.FACEBOOK_CALLBACK_URL}?type=${req.query.type}`,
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
  controller.socialCallback,
);

router.get('/google', (req, res, next) => {
  passport.authenticate('google', {
    scope: [
      'https://www.googleapis.com/auth/userinfo.email',
      'https://www.googleapis.com/auth/userinfo.profile',
    ],
    session: false,
    callbackURL: `${process.env.GOOGLE_CALLBACK_URL}?type=${req.query.type}`,
  })(req, res, next)
});

router.get('/google/callback', (req, res, next) => {
    passport.authenticate('google', {
      session: false,
      callbackURL: `${process.env.GOOGLE_CALLBACK_URL}?type=${req.query.type}`,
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
  controller.socialCallback,
);

module.exports = router;
