var express = require('express');
var bodyParser = require('body-parser');
const clients = require('socket.io-emitter')({
  host: process.env.CACHE_URL || 'localhost',
  port: process.env.CACHE_PORT || 6379
});
const votes = {};

var app = express();
app.use(bodyParser.json());

app.post('/', function(req, res) {
  var voteInfo = {};

  try {
    voteInfo = JSON.parse(req.body.Message);
  } catch(e) {
    return res.status(400).send('malformed message');
  }

  if (typeof voteInfo.optionId === 'undefined' ||
      typeof voteInfo.pollId === 'undefined' ||
      (voteInfo.count && isNaN(Number(voteInfo.count))) ) {
    return res.status(400).send('Missing optionId/pollId or improper count');
  }

  voteInfo.count = +voteInfo.count || 1;

  if(typeof votes[voteInfo.pollId] === 'undefined') {
    votes[voteInfo.pollId] = {};
  }
  if(typeof votes[voteInfo.pollId][voteInfo.optionId] === 'undefined') {
    votes[voteInfo.pollId][voteInfo.optionId] = 0;
  }

  console.log('Incrementing', voteInfo.pollId, voteInfo.optionId, voteInfo.count);
  votes[voteInfo.pollId][voteInfo.optionId] += voteInfo.count;
  res.status(200).send('Saved vote');
});

app.listen(process.env.PORT || 3000);

function notifyClients() {
  for (var pollId in votes) {
    if (!votes.hasOwnProperty(pollId)) continue;
    console.log('Notify Clients:', pollId);
    clients.of('/poll').in(pollId).emit('results', {
      delta: true,
      set: votes[pollId]
    });
    delete votes[pollId];
  }
}

setInterval(notifyClients, 1000);
