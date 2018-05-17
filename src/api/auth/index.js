import express from 'express';
import passport from 'passport';
import * as controller from './auth.controller';
import * as userController from '../users/users.controller';
import registrationController from '../registration/controller';
import resourceLimitController from '../../controllers/responseLimit';

const basePath = process.env.API_ROOT;

const router = express.Router();

router.post('/', controller.login);
router.delete('/', controller.logout);
router.get('/facebook', (req, res, next) => {
  passport.authenticate('facebook', {
    scope: 'email',
    session: false,
  })(req, res, next);
});

router.get('/facebook/callback',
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

router.get('/social',
  (req, res, next) => {
    passport.authenticate('facebook', {
      session: false,
    })(req, res, next);
  },
  (req, res) => {
    const { _json, _raw, ...u } = req.user;
    const user = {
      firstName: _json.first_name,
      lastName: _json.last_name,
      email: _json.email,
      id: _json.id,
      provider: u.provider,
    };
    res.render('registration/callback-template', {
      basePath,
      user: JSON.stringify(user),
    });
  },
);

module.exports = router;
