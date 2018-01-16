import http from 'http';
import express from 'express';
import awsXray from 'aws-xray-sdk';
import winston from 'winston';

import config from './config/environment';
import database from './lib/database';

// Setup server
const app = express();
app.use(awsXray.express.openSegment('ballot-app'));
const server = http.createServer(app);

require('./config/express').default(app);
require('./config/routes').default(app);
require('./config/auth').default(app);
require('./api/event').default(server);

app.use(awsXray.express.closeSegment());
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
