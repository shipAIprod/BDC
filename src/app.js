import http from 'http';
import express from 'express';
import winston from 'winston';
import * as Sentry from '@sentry/node';
import * as Tracing from '@sentry/tracing';

import config from './config/environment';
import database from './lib/database';

// Setup server
const app = express();
const server = http.createServer(app);

if (process.env.NODE_ENV !== 'local') {
  Sentry.init({
    dsn: 'https://850e9d0d7469411e9a1360958711fbba@sentry.io/1788533',
    environment: process.env.NODE_ENV,
    integrations: [
      new Sentry.Integrations.Http({ tracing: true }),
      new Tracing.Integrations.Express({ 
        app
      })
    ],
    tracesSampleRate: 1.0
  });
  app.use(Sentry.Handlers.requestHandler());
  app.use(Sentry.Handlers.tracingHandler());
  app.use(Sentry.Handlers.errorHandler());
}

require('./config/express').default(app);
require('./config/routes').default(app);
require('./config/auth').default(app);
require('./api/event').default(server);

app.use((err, req, res, next) => { // eslint-disable-line no-unused-vars
  if (err.name === 'UnauthorizedError') {
    res.status(401).end();
  } else {
    // eslint-disable-next-line no-console
    process.env.NODE_ENV === 'local' ? console.error(err) : Sentry.captureException(err);
    !res.headersSent && res.status(err.status || 500).send({
      id: err.id || 'error',
      message: err.reason ? err.reason : undefined
    });
  }
});

// Start server
database.sync().then(() => {
  app.mainServer = server.listen(
    config.port, config.ip, () => {
      winston.info(
        'Server listening on %d, in %s mode',
        config.port,
        app.get('env'),
      );
    });
});

// Expose app
module.exports = app;
