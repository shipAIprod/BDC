const express = require('express');
const Sentry = require('@sentry/node');

const VoteManager = require('./managers/Vote');
const FeedbackManager = require('./managers/Feedback');
const ResponseManager = require('./managers/Response');
const { parseJSON } = require('./helpers/utils');
const config = require('./config');

Sentry.init({
  dsn: config.sentry.dsn,
  environment: config.app.env
});

const app = express();

app.use(express.json());
app.post('/', async (req, res) => {
  try {
    const data = parseJSON(req.body.Message);
    if (!data) return res.sendStatus(400);

    const { type } = data;

    if (!type) {
      console.log('Missing message type');
      return res.sendStatus(400);
    }
  
    if (type === 'Vote') {
      await VoteManager.injest(data);
      await ResponseManager.injest(data);
    } else if (type === 'Feedback') {
      await FeedbackManager.injest(data);
      await ResponseManager.injest(data);
    }
  
    res.send('Stored vote/feedback');
  } catch (err) {
    console.log(err);
    Sentry.captureException(err);
    res.sendStatus(500);
  }
});

const tick = async () => {
  try {
    await Promise.all([
      VoteManager.onTick(),
      FeedbackManager.onTick(),
      ResponseManager.onTick()
    ]);
  } catch (err) {
    console.log('Tick error:', err);
    Sentry.captureException(err);
  }
};

app.listen(config.app.port);
setInterval(tick, 1000);

process.on('unhandledRejection', (err) => {
  console.log('Received unhandled rejection:', err);
  Sentry.captureException(err);
});
