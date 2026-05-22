/* eslint-disable global-require */
import express from 'express';
import templateRendererApi from '../api/template-renderer';
import usersRouter from '../routes/users';
import eventRouter from '../routes/event';
import assetsRouter from '../routes/assets';
import authRouter from '../routes/auth';
import emailApi from '../api/email';
import passwordApi from '../api/password';
import pollRouter from '../routes/poll';
import plansRouter from '../routes/plans';
import feedbackApi from '../api/feedback';
import facebookApi from '../api/facebook';
import twitterApi from '../api/twitter';
import registrationRouter from '../routes/registration';
import responseApi from '../api/response';
import migrateApi from '../api/migrate';
import cardApi from '../api/card';
import paymentApi from '../api/payment';
import openRouter from '../routes/open';
import stripeApi from '../api/stripe';
import winnersApi from '../api/winners';
import notificationApi from '../api/notification';
import analyticsApi from '../api/analytics';
import qaApi from '../api/qa';
import pptAddinApi from '../api/ppt-addin';
import gamificationApi from '../api/gamification';
import inviteApi from '../api/invite';
import appsumoRouter from '../routes/appsumo';
import csvRouter from '../routes/csv';
import pollGroupRouter from '../routes/pollGroup';
import brandingTemplateRouter from '../routes/brandingTemplate';
import whitelistRouter from '../routes/whitelist';
import engagementRouter from '../routes/engagement';
import engagementTemplatesRouter from '../api/engagementTemplates/routes';
import playRouter from '../routes/play';
import apiRouter from '../routes/api';
import onboardingRouter from '../routes/onboarding';
import onAirApi from '../api/on-air';
import presentationApi from '../api/presentation';
import qaPageApi from '../api/qa/page';
import adminApi from '../api/admin';

export default function (app) {
  const router = express.Router();

  router.use(['/user', '/users'], usersRouter);
  router.use('/event', eventRouter);
  router.use('/asset', assetsRouter);
  router.use('/auth', authRouter);
  router.use('/email', emailApi);
  router.use('/password', passwordApi);
  router.use('/poll', pollRouter);
  router.use(['/plan', '/plans'], plansRouter);
  router.use('/feedback', feedbackApi);
  router.use('/facebook', facebookApi);
  router.use('/twitter', twitterApi);
  router.use('/registration', registrationRouter);
  router.use('/response', responseApi);
  router.use('/migrate', migrateApi);
  router.use('/card', cardApi);
  router.use('/payment', paymentApi);
  router.use('/open', openRouter);
  router.use('/stripe', stripeApi);
  router.use('/winners', winnersApi);
  router.use('/notification', notificationApi);
  router.use('/analytics', analyticsApi);
  router.use('/questionAnswer', qaApi);
  router.use('/ppt', pptAddinApi);
  router.use('/gamification', gamificationApi);
  router.use('/invite', inviteApi);
  router.use('/appsumo', appsumoRouter);
  router.use('/csv', csvRouter);
  router.use('/pollGroup', pollGroupRouter);
  router.use('/brandingTemplate', brandingTemplateRouter);
  router.use('/whitelist', whitelistRouter);
  router.use('/engagement', engagementRouter);
  router.use('/engagement/templates', engagementTemplatesRouter);
  router.use('/onboarding', onboardingRouter);

  // set the view engine to ejs
  app.set('view engine', 'ejs');
  app.use('/api/v1', router);
  app.get('/api/v2/registration/signup', templateRendererApi.renderSignUpTemplateV2);
  app.use('/static', express.static('public'));
  app.use('/play', playRouter);
  app.use('/api', apiRouter);
  app.use('/on-air', onAirApi);
  app.use('/presentation', presentationApi);
  app.use('/questionAnswer', qaPageApi);
  app.use('/admin', adminApi);

  app.route('/*').get((req, res) => {
    res.status(404).end();
  });
}
