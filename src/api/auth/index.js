import express from 'express';
import passport from 'passport';
import * as controller from './auth.controller';
import * as userController from '../users/users.controller';
import registrationController from '../registration/controller';
import resourceLimitController from '../../controllers/responseLimit';
import model from '../../controllers/model/template';

const basePath = process.env.API_ROOT;

const router = express.Router();

router.post('/', controller.login);
router.delete('/', controller.logout);
router.get('/facebook', passport.authenticate('facebook', {
  scope: 'email',
  session: false,
}));

router.get('/google', passport.authenticate('google', {
  scope: [
    'https://www.googleapis.com/auth/userinfo.email',
    'https://www.googleapis.com/auth/userinfo.profile',
  ],
  session: false,
}));

router.get('/social',
  controller.addSocialProfileToBody,
  userController.create,
  registrationController.giveInitialAccountName,
  registrationController.setDefaultTemplates,
  registrationController.giveInitialPlan,
  resourceLimitController.insertInitialPlanResponseLimit,
  registrationController.insertUserSettings,
  registrationController.insertEndpointSettings,
  registrationController.addDefaultView,
  controller.socialCallback
);

router.get('/:provider/callback',
  (req, res, next) => {
    passport.authenticate(req.params.provider, {
      session: false,
    }, (err, user, info) => {
      if(err || !user) {
        console.log('Social auth failed:', req.params.provider, err);
        return res.redirect(`${basePath}/api/v1/registration/signup`);
      }
      req.user = user;
      next();
    })(req, res, next);
  },
  (req, res) => {
    const { name: { familyName, givenName }, emails, id, provider, displayName } = req.user;
    const email = emails && emails.length ? emails[0].value : '';
    const name = displayName || `${givenName} ${familyName}`;
    const user = { id, provider, email, name };
    const templateModel = Object.assign(model.get(), {
      socialAuthLink: `${basePath}api/v1/auth/social`,
      user: JSON.stringify(user),
    });
    res.render('registration/social-auth-callback-template', templateModel);
  },
);

module.exports = router;
