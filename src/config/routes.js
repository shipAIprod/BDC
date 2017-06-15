import express from 'express';
import winston from 'winston';
// import createPoll from '../api/poll/create';
// import getSinglePoll from '../api/poll/getSinglePoll';

import {HttpError, UnauthorizedError} from '../lib/errors/http';

export default function(app) {
  const router = express.Router();
  /* eslint-disable global-require */
  router.use('/users', require('../api/users'));
  router.use('/templates', require('../api/users'));
  router.use('/backgrounds', require('../api/users'));
  router.use('/auth', require('../api/auth'));
  router.use('/poll', require('../api/poll'));
  /* eslint-enable global-require */
  app.use('/api/v1', router);

  app.route('/*')
    .get((req, res) => {
      res.status(404).end();
    });

  // app.route('/create')
  // // .get(getPoll)
  //   .post(createPoll());
  // app.route('/poll/:id')
  // .get(getSinglePoll);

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
    winston.error(err);
    if (err.name === 'UnauthorizedError') {
      err = new UnauthorizedError(
        'Authentication token is either invalid or expired.',
        err.message
      );
    }
    if (err instanceof HttpError) {
      res.status(err.status).json(err.toJSON());
    } else {
      res.status(500).end();
    }
  });
}
