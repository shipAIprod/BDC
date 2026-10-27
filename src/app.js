import http from 'http';
import express from 'express';
import * as Sentry from '@sentry/node';

import config from './config/environment';
import database from './lib/database';
import { initializeAssociations } from './models/associations';
import { engagementQueue } from './jobs/engagementCalculation';
import { checkJwtSecrets } from './lib/startupChecks';

// Setup server
const app = express();
const server = http.createServer(app);

if (process.env.NODE_ENV !== 'local') {
  Sentry.init({
    dsn: 'https://850e9d0d7469411e9a1360958711fbba@sentry.io/1788533',
    environment: process.env.NODE_ENV
  });
  app.use(Sentry.Handlers.requestHandler());
  app.use(Sentry.Handlers.errorHandler());
}

// Logs an error (never throws) if the app-user and dashboard JWT secrets differ.
checkJwtSecrets();

require('./config/express').default(app);
require('./config/routes').default(app);
require('./config/auth').default(app);
require('./api/event').default(server);

// Initialize all model associations
initializeAssociations();

// Initialize queues
engagementQueue.on('ready', () => {
  console.log('Engagement calculation queue is ready');
});

engagementQueue.on('error', (error) => {
  console.error('Engagement calculation queue error:', error);
});

app.use((err, req, res, next) => { // eslint-disable-line no-unused-vars
  if (err.name === 'UnauthorizedError') {
    res.status(401).end();
  } else {
    if (process.env.NODE_ENV === 'local') {
      // eslint-disable-next-line no-console
      console.error(err);
    } else if (err.status !== 400 && !err.skipSentry) {
      console.error(err);
      Sentry.captureException(err);
    }
    !res.headersSent && res.status(err.status || 500).send({
      id: err.id || 'error',
      message: err.reason ? err.reason : undefined
    });
  }
});

// Start server.
// Migrations (see migrations/) are the single source of truth for the schema now --
// this used to call database.sync() at every boot, which had the app inspect/mutate
// the live schema on startup instead of relying on migrations. authenticate() keeps a
// connectivity check without touching the schema.
database.authenticate().then(() => {
  app.mainServer = server.listen(
    config.port, config.ip, () => {
      console.log(
        'Server listening on %d, in %s mode',
        config.port,
        app.get('env'),
      );
    });
}).catch((err) => {
  console.error('Database connection failed:', err);
  process.exit(1);
});

// Expose app
module.exports = app;
