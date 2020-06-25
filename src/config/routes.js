/* eslint-disable global-require */
import * as Sentry from '@sentry/node';
import express from 'express';
import template from '../api/registration/templateRenderer';

export default function(app) {
  const router = express.Router();

  router.use(['/user', '/users'], require('../api/users'));
  router.use('/templates', require('../api/users'));
  router.use('/backgrounds', require('../api/users'));
  router.use('/auth', require('../api/auth'));
  router.use('/email', require('../api/email'));
  router.use('/password', require('../api/password'));
  router.use('/poll', require('../api/poll'));
  router.use('/plan', require('../api/plan'));
  router.use('/asset', require('../api/asset'));
  router.use('/feedback', require('../api/feedback'));
  router.use('/facebook', require('../api/facebook'));
  router.use('/twitter', require('../api/twitter'));
  router.use('/registration', require('../api/registration'));
  router.use('/response', require('../api/response'));
  router.use('/migrate', require('../api/migrate'));
  router.use('/card', require('../api/card'));
  router.use('/payment', require('../api/payment'));
  router.use('/open', require('../api/open'));
  router.use('/stripe', require('../api/stripe'));
  router.use('/winners', require('../api/winners'));
  router.use('/notification', require('../api/notification'));
  router.use('/analytics', require('../api/analytics'));
  router.use('/questionAnswer', require('../api/qa'));
  router.use('/ppt', require('../api/ppt-addin'));
  router.use('/gamification', require('../api/gamification'));
  // set the view engine to ejs
  app.set('view engine', 'ejs');
  app.use('/api/v1', router);
  app.get('/api/v2/registration/signup', template.renderSignUpTemplateV2);
  app.get('/api/v3/registration/signup', template.renderSignUpTemplateV3);
  app.use('/static', express.static('public'));
  app.use('/play', require('../api/play'));
  app.use('/on-air', require('../api/on-air'));
  app.use('/presentation', require('../api/presentation'));
  app.use('/questionAnswer', require('../api/qa/page')); // TODO: Remove, deprecated
  app.use('/admin', require('../api/admin'));

  app.route('/*').get((req, res) => {
    res.status(404).end();
  });

  /**
   * Default error handler
   *
   * Requires the full set of arguments to distinct from a regular middleware
   *
   * @param  {Error|Object}   err  Error that is passed via next functions
   * @param  {Request}        req  Request object 
   * @param  {ServerResponse} res  Server response crafted in the endpoint
   * @param  {Function}       next Continues the express middleware stack
   */
  app.use((err, req, res, next) => { // eslint-disable-line no-unused-vars
    if (err.name === 'UnauthorizedError') {
      res.status(401).end();
    } else {
      // eslint-disable-next-line no-console
      process.env.NODE_ENV === 'local' ? console.error(err) : Sentry.captureException(err);
      !res.headersSent && res.status(err.statusCode || 500).send({ id: err.id || 'error' });
    }
  });
}
