import { Router } from 'express';
import expressJwt from 'express-jwt';
import * as Sentry from '@sentry/node';

import config from '../../config/environment';
import authApi from '../../api/auth';
import * as tokenApi from '../../api/token';
import * as userApi from '../../api/users';
import registrationApi from '../../api/registration';
import * as planApi from '../../api/plans';
import * as appsumoController from '../../api/appsumo';
import * as pollApi from '../../api/poll';

const router = Router();

router.post('/', authApi.login);
router.delete('/', authApi.logout);
router.get('/facebook', authApi.facebookAuth);
router.get('/google', authApi.googleAuth);
router.get('/microsoft', authApi.microsoftAuth);
router.get(
  '/social',
  authApi.attachSocialProfile,
  userApi.create,
  userApi.verifySocialLoginUser,
  registrationApi.giveInitialAccountName,
  userApi.setEventCode,
  registrationApi.setDefaultTemplates,
  registrationApi.setInitialTours,
  registrationApi.giveInitialPlan,
  planApi.setPlanResponseLimit,
  userApi.saveUserInfo,
  registrationApi.insertUserSettings,
  registrationApi.insertChatSettings,
  registrationApi.insertEndpointSettings,
  registrationApi.insertDefaultFeatures,
  registrationApi.addDefaultView,
  registrationApi.checkForSpecialCodes,
  appsumoController.applyAppSumoPlan,
  pollApi.create.gatherDemoWebPollData,
  pollApi.create.prepareData,
  pollApi.create.createPoll,
  authApi.socialCallback,
);
router.get('/:provider/callback', authApi.completeSocialAuth);
router.get('/:provider/init', authApi.initSocialAuth);
router.post('/social/token', tokenApi.create);
router.get('/social/token', tokenApi.getMessage);
router.use(
  expressJwt({
    secret: config.jwt.secret,
    requestProperty: 'token',
    credentialsRequired: false,
  }),
);

router.post('/refresh', authApi.refresh);

export default router;
