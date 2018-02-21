const express = require('express');
const bodyParser = require('body-parser');
const clients = require('socket.io-emitter')({
  host: process.env.CACHE_URL || 'localhost',
  port: process.env.CACHE_PORT || 6379
});
const analyticsToDDB = require('./helpers/analyticsToDDB');
const utils = require('./helpers/utils');

const votes = {};
const analytics = {};
let feedback = [];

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

  if(data.type === 'vote') {
    processVote(data);
  } else if(data.type === 'feedback') {
    processFeedback(data);
  }

  res.status(200).send('Stored vote/feedback');
});

function processVote(voteInfo) {
  if (typeof voteInfo.optionId === 'undefined' ||
      typeof voteInfo.pollId === 'undefined' ||
      typeof voteInfo.source === 'undefined' ||
      (voteInfo.count && isNaN(Number(voteInfo.count))) ) {
    console.log('Missing optionId/pollId or improper count');
    return;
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
}

function processFeedback(feedbackInfo) {
  if (!feedbackInfo.accountId || isNaN(parseInt(feedbackInfo.accountId)) ||
      !feedbackInfo.accountIdType || !feedbackInfo.pollId ||
      !feedbackInfo.phoneNumber || !feedbackInfo.source ||
      !feedbackInfo.feedback) {
    console.log('Feedback message missing properties');
  }

  feedback.push({
    PutRequest: {
      Item: {
        "feedbackId": utils.uuidv4(),
        "userId": feedbackInfo.userId,
        "accountId": +feedbackInfo.accountId,
        "accountIdType": feedbackInfo.accountIdType,
        "pollId": feedbackInfo.pollId,
        "author": feedbackInfo.phoneNumber,
        "receivedTimeStamp": new Date().getTime(),
        "state": "unread",
        "source": feedbackInfo.source,
        "message": feedbackInfo.feedback
      }
    }
  });
}

function processAggregateData() {
  processVotes();
  processFeedbacks();
}

function processFeedbacks() {
  feedback.length && analyticsToDDB.saveFeedbacks(feedback);
}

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
    analyticsToDDB.saveVotes(pollId, analytics[pollId], votes[pollId]);

    delete analytics[pollId];
    delete votes[pollId];
  }
}

app.listen(process.env.PORT || 3000);
setInterval(processAggregateData, 1000);
