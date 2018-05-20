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
router.get('/facebook', passport.authenticate('facebook', {
  scope: 'email',
  session: false,
}));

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
  passport.authenticate('facebook', {
    session: false,
  }),
  (req, res) => {
    const user = {
      firstName: req.user.name.givenName,
      lastName: req.user.name.familyName,
      emails: req.user.emails,
      id: req.user.id,
      provider: req.user.provider,
    };
    const email = user.emails && user.emails.length ? user.emails[0].value : '';
    user.email = email;
    res.render('registration/callback-template', {
      basePath,
      user: JSON.stringify(user),
    });
  },
);

module.exports = router;
