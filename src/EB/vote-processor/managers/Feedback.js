const docClient = require('../helpers/DDBConnection');
const Clients = require('../helpers/Clients');
const Cache = require('../helpers/Cache');
const utils = require('../helpers/utils');
const async = require('async');
const Filter = require('bad-words');

const DDBBatchLimit = 25;
const tableName = 'feedback';
let feedback = [];
let pollFeedback = {};

function batchPut() {
  if(!feedback.length) return;
  var batches = [];
  while(feedback.length) {
    batches.push(feedback.splice(0, DDBBatchLimit));
  }
  executePut(batches, tableName);
}

function executePut(batches, table) {
  let executions = [];
  const params = {
    RequestItems: {}
  };

  for (let i = 0; i < batches.length; i++) {
    executions.push((cb) => {
      params.RequestItems[table] = batches.pop();
      docClient.batchWrite(params, (err, data) => {
        if (err) {
          return cb(err);
        }
        cb(false);
      });
    });
  }

  async.parallel(executions, (err, results) => {
    console.log('Saving feedback error status', err);
  });
}

function onTick() {
  /*ddbMetric.put({
    tableName,
    GSINames: ['userId-receivedTimeStamp-index','pollId-receivedTimeStamp-index']
  }, feedback.length);*/
  batchPut();
  notifyClients();
}

function notifyClients() {
  for(var pollId in pollFeedback) {
    if(!pollFeedback.hasOwnProperty(pollId)) continue;
    broadcast(pollId);
    delete pollFeedback[pollId];
  }
}

function broadcast(pollId) {
  Clients.broadcast('poll', pollId, 'feedback', {
    delta: true,
    set: pollFeedback[pollId]
  });
}

function processFeedback(feedbackInfo, callback) {
  if (!feedbackInfo.accountId || isNaN(+feedbackInfo.accountId) ||
      !feedbackInfo.userId || isNaN(+feedbackInfo.userId) ||
      !feedbackInfo.pollId || isNaN(+feedbackInfo.pollId) ||
      !feedbackInfo.accountIdType || !feedbackInfo.voterId ||
      !feedbackInfo.source || !feedbackInfo.feedback) {
    console.log('Feedback message missing properties');
    return callback(true);
  }

  const feedbackId = utils.uuidv4();
  const timeReceived = new Date().getTime();
  const filter = new Filter();

  feedback.push({
    PutRequest: {
      Item: {
        feedbackId: feedbackId,
        userId: +feedbackInfo.userId,
        accountId: +feedbackInfo.accountId,
        accountIdType: feedbackInfo.accountIdType,
        pollId: +feedbackInfo.pollId,
        author: feedbackInfo.voterId,
        receivedTimeStamp: timeReceived,
        // state: filter.isProfane(feedbackInfo.feedback) ? 'profane' : 'unread',
        state: 'unread',
        source: feedbackInfo.source,
        message: feedbackInfo.feedback
      }
    }
  });

  if(!pollFeedback[+feedbackInfo.pollId]) {
    pollFeedback[+feedbackInfo.pollId] = [];
  }
  pollFeedback[+feedbackInfo.pollId].push({
    feedbackId: feedbackId,
    pollId: +feedbackInfo.pollId,
    receivedTimeStamp: timeReceived,
    // state: filter.isProfane(feedbackInfo.feedback) ? 'profane' : 'unread',
    state: 'unread',
    source: feedbackInfo.source,
    message: feedbackInfo.feedback
  });
  callback(false);
}

function injest(inputData, callback) {
  console.log('injest', inputData, '-', new Date());
  Cache.canVoteOnPoll(inputData, function(canVote) {
    if (!canVote) return callback(true);
    processFeedback(inputData, callback);
  });
}

module.exports = {
  onTick,
  injest,
};
