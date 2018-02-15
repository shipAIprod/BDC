const express = require('express');
const bodyParser = require('body-parser');
const clients = require('socket.io-emitter')({
  host: process.env.CACHE_URL || 'localhost',
  port: process.env.CACHE_PORT || 6379
});
const analyticsToDDB = require('./helpers/analyticsToDDB');

const votes = {};
const analytics = {};

const app = express();
app.use(bodyParser.json());

app.post('/', function(req, res) {
  let voteInfo = {};

  try {
    voteInfo = JSON.parse(req.body.Message);
  } catch(e) {
    return res.status(400).send('malformed message');
  }

  if (typeof voteInfo.optionId === 'undefined' ||
      typeof voteInfo.pollId === 'undefined' ||
      typeof voteInfo.source === 'undefined' ||
      (voteInfo.count && isNaN(Number(voteInfo.count))) ) {
    return res.status(400).send('Missing optionId/pollId or improper count');
  }

  voteInfo.count = +voteInfo.count || 1;

  // Setup aggregate votes container
  if(typeof votes[voteInfo.pollId] === 'undefined') {
    votes[voteInfo.pollId] = {};
  }
  if(typeof votes[voteInfo.pollId][voteInfo.optionId] === 'undefined') {
    votes[voteInfo.pollId][voteInfo.optionId] = 0;
  }

  // Setup votes per option container
  if(typeof analytics[voteInfo.pollId] === 'undefined') {
    analytics[voteInfo.pollId] = {};
  }
  if(typeof analytics[voteInfo.pollId]['id' + voteInfo.optionId] === 'undefined') {
    analytics[voteInfo.pollId]['id' + voteInfo.optionId] = {
      Overall: 0,
      FB: 0,
      TW: 0,
      SMS: 0,
      CMS: 0,
      WEB: 0
    };
  }

  console.log('Incrementing', voteInfo.pollId, voteInfo.optionId, voteInfo.count);
  votes[voteInfo.pollId][voteInfo.optionId] += voteInfo.count;
  analytics[voteInfo.pollId]['id' + voteInfo.optionId].Overall += voteInfo.count;
  analytics[voteInfo.pollId]['id' + voteInfo.optionId][voteInfo.source] += voteInfo.count;
  res.status(200).send('Stored vote');
});

app.listen(process.env.PORT || 3000);

function processVotes() {
  for (let pollId in votes) {
    if (!votes.hasOwnProperty(pollId)) continue;
    console.log('processVotes:', pollId);

    // Notify clients
    clients.of('/poll').in(pollId).emit('results', {
      delta: true,
      set: votes[pollId]
    });

    // Save analytics to DDB
    analyticsToDDB.save(pollId, analytics[pollId], votes[pollId]);

    delete analytics[pollId];
    delete votes[pollId];
  }
}

setInterval(processVotes, 1000);
