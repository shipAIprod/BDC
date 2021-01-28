import express from 'express';
import passport from 'passport';
import expressJwt from 'express-jwt';
import config from '../../config/environment';
import tokenStore from './tokenStore';
import * as controller from './auth.controller';
import * as userApi from '../users';
import create from '../poll/create';
import registrationController from '../registration/controller';
import resourceLimitController from '../../controllers/responseLimit';
import model from '../../controllers/model/template';
import * as appsumoController from '../../controllers/appsumo';

const basePath = process.env.API_ROOT;

const router = express.Router();
const supportedProviders = ['google', 'facebook'];

router.post('/', controller.login);
router.delete('/', controller.logout);
router.get('/facebook', passport.authenticate('facebook', {
  scope: 'email',
  session: false,
  authType: 'reauthenticate'
}));

router.get('/google', passport.authenticate('google', {
  scope: [
    'https://www.googleapis.com/auth/userinfo.email',
    'https://www.googleapis.com/auth/userinfo.profile',
  ],
  session: false,
  prompt: 'select_account'
}));

router.get('/social',
  controller.attachSocialProfile,
  userApi.create,
  registrationController.giveInitialAccountName,
  userApi.setEventCode,
  registrationController.setDefaultTemplates,
  registrationController.setInitialTours,
  registrationController.giveInitialPlan,
  resourceLimitController.setPlanResponseLimit,
  userApi.saveUserInfo,
  registrationController.insertUserSettings,
  registrationController.insertEndpointSettings,
  registrationController.insertDefaultFeatures,
  registrationController.addDefaultView,
  registrationController.checkForSpecialCodes,
  appsumoController.applyAppSumoPlan,
  create.gatherDemoWebPollData,
  create.prepareData,
  create.createPoll(),
  controller.socialCallback
);

router.get('/:provider/callback',
  (req, res, next) => {
    passport.authenticate(req.params.provider, {
      session: false,
    }, (err, user, info) => {
      if(err || !user) {
        console.log('Social auth failed:', req.params.provider, err);
        return res.redirect(`${basePath}api/v1/registration/signup`);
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

router.get('/:provider/init', (req, res) => {
  const provider = req.params.provider;
  if(supportedProviders.indexOf(provider) === -1) {
    return res.status(404).end();
  }
  const templateModel = Object.assign(model.get(), {
    socialAuthLink: `${basePath}api/v1/auth/${provider}`,
    provider,
  });
  res.render('registration/social-auth-init-template', templateModel);
});

// TODO: Switch these to JWT
router.post('/social/token', tokenStore.create);
router.get('/social/token', tokenStore.getMessage);

router.use(expressJwt({
  secret: config.jwt.secret,
  requestProperty: 'token',
  credentialsRequired: false
}));
router.post('/refresh', controller.refresh);

module.exports = router;
