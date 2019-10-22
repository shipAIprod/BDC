import http from 'http';
import express from 'express';
import winston from 'winston';
import * as Sentry from '@sentry/node';

import config from './config/environment';
import database from './lib/database';

// Setup server
const app = express();
const server = http.createServer(app);

Sentry.init({ dsn: 'https://850e9d0d7469411e9a1360958711fbba@sentry.io/1788533' });
// The request handler must be the first middleware on the app
app.use(Sentry.Handlers.requestHandler());

// The error handler must be before any other error middleware
app.use(Sentry.Handlers.errorHandler());

require('./config/express').default(app);
require('./config/routes').default(app);
require('./config/auth').default(app);
require('./api/event').default(server);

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
