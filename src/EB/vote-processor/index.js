const express = require('express');
const bodyParser = require('body-parser');
const VoteManager = require('./managers/Vote');
const FeedbackManager = require('./managers/Feedback');
const ResponseManager = require('./managers/Response');

const app = express();
app.use(bodyParser.json());

app.post('/', function(req, res) {
  let data = {};

  try {
    data = JSON.parse(req.body.Message);
  } catch(e) {
    console.log('malformed message');
    return res.status(400).end();
  }
  if(!data.type) {
    console.log('Missing message type');
    return res.status(400).end();
  }

  if(data.type === 'Vote') {
    VoteManager.injest(data, onInjest);
  } else if(data.type === 'Feedback') {
    FeedbackManager.injest(data, onInjest);
  }

  function onInjest(err) {
    if(err) return;
    ResponseManager.injest(data.userInfo.userId);
  }

  res.status(200).send('Stored vote/feedback');
});

function tick() {
  VoteManager.onTick();
  FeedbackManager.onTick();
  ResponseManager.onTick();
}

app.listen(process.env.PORT || 3000);
setInterval(tick, 1000);
