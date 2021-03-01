import { Router } from 'express';
import expressJwt from 'express-jwt';

import config from '../../config/environment';
import authApi from '../../api/auth';
import tokenApi from '../../api/token';
import * as userApi from '../../api/users';
import registrationApi from '../../api/registration'; // @todo: sentry coverage
import resourceLimitController from '../../controllers/responseLimit'; // @todo: sentry coverage
import * as appsumoController from '../../controllers/appsumo'; // @todo: sentry coverage
import create from '../../api/poll/create'; // @todo: sentry coverage

const router = Router();

router.post('/', authApi.login);
router.delete('/', authApi.logout);
router.get('/facebook', authApi.facebookAuth);
router.get('/google', authApi.googleAuth);
router.get('/social',
  authApi.attachSocialProfile,
  userApi.create,
  registrationApi.giveInitialAccountName,
  userApi.setEventCode,
  registrationApi.setDefaultTemplates,
  registrationApi.setInitialTours,
  registrationApi.giveInitialPlan,
  resourceLimitController.setPlanResponseLimit,
  userApi.saveUserInfo,
  registrationApi.insertUserSettings,
  registrationApi.insertEndpointSettings,
  registrationApi.insertDefaultFeatures,
  registrationApi.addDefaultView,
  registrationApi.checkForSpecialCodes,
  appsumoController.applyAppSumoPlan,
  create.gatherDemoWebPollData,
  create.prepareData,
  create.createPoll(),
  authApi.socialCallback
);
router.get('/:provider/callback', authApi.completeSocialAuth);
router.get('/:provider/init', authApi.initSocialAuth);
router.post('/social/token', tokenApi.create);
router.get('/social/token', tokenApi.getMessage);
router.use(expressJwt({
  secret: config.jwt.secret,
  requestProperty: 'token',
  credentialsRequired: false
}));

router.post('/refresh', authApi.refresh);

module.exports = router;