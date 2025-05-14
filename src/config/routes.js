/* eslint-disable global-require */
import express from 'express';
import templateRendererApi from '../api/template-renderer';

export default function (app) {
  const router = express.Router();

  router.use(['/user', '/users'], require('../routes/users'));
  router.use('/event', require('../routes/event'));
  router.use('/asset', require('../routes/assets'));
  router.use('/auth', require('../routes/auth'));
  router.use('/email', require('../api/email'));
  router.use('/password', require('../api/password'));
  // router.use('/poll', require('../api/poll'));
  router.use('/poll', require('../routes/poll'));
  router.use(['/plan', '/plans'], require('../routes/plans'));
  router.use('/feedback', require('../api/feedback'));
  router.use('/facebook', require('../api/facebook'));
  router.use('/twitter', require('../api/twitter'));
  router.use('/registration', require('../routes/registration'));
  router.use('/response', require('../api/response'));
  router.use('/migrate', require('../api/migrate')); // @todo: Only admin users should be able to access this api
  router.use('/card', require('../api/card'));
  router.use('/payment', require('../api/payment'));
  router.use('/open', require('../routes/open'));
  router.use('/stripe', require('../api/stripe'));
  router.use('/winners', require('../api/winners'));
  router.use('/notification', require('../api/notification'));
  router.use('/analytics', require('../api/analytics'));
  router.use('/questionAnswer', require('../api/qa'));
  router.use('/ppt', require('../api/ppt-addin'));
  router.use('/gamification', require('../api/gamification'));
  router.use('/invite', require('../api/invite'));
  router.use('/appsumo', require('../routes/appsumo'));
  router.use('/csv', require('../routes/csv'));
  router.use('/pollGroup', require('../routes/pollGroup'));
  router.use('/whitelist', require('../routes/whitelist'));
  router.use('/engagement', require('../routes/engagement'));
  router.use('/api', require('../routes/api'));

  // set the view engine to ejs
  app.set('view engine', 'ejs');
  app.use('/api/v1', router);
  app.get( // @todo: Do we need this?
    '/api/v2/registration/signup',
    templateRendererApi.renderSignUpTemplateV2
  );
  // app.get('/api/v3/registration/signup', template.renderSignUpTemplateV3);
  app.use('/static', express.static('public'));
  app.use('/play', require('../routes/play'));
  app.use('/on-air', require('../api/on-air'));
  app.use('/presentation', require('../api/presentation'));
  app.use('/questionAnswer', require('../api/qa/page')); // TODO: Remove, deprecated
  app.use('/admin', require('../api/admin'));

  app.route('/*').get((req, res) => {
    res.status(404).end();
  });
}
