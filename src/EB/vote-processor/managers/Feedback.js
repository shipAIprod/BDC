const docClient = require('../helpers/DDBConnection');
const Clients = require('../helpers/Clients');
const Cache = require('../helpers/Cache');
const utils = require('../helpers/utils');
const async = require('async');
const common = require('../helpers/common');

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
  pollId !== -1 && Clients.broadcast('poll', pollId, 'feedback', {
    delta: true,
    set: pollFeedback[pollId]
  });
}

async function processFeedback(feedbackInfo, callback) {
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
        state: await common.isProfane(feedbackInfo) ? 'profane' : 'unread',
        isAnonymous: await common.isAnonymous(feedbackInfo) ? 1 : 0,
        source: feedbackInfo.source,
        message: feedbackInfo.feedback,
        authorName: feedbackInfo.authorName || '',
        authorEmail: feedbackInfo.authorEmail || '',
        type: feedbackInfo.feedbackType || '',
        voteCount: feedbackInfo.voteCount || 0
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
    state: await common.isProfane(feedbackInfo) ? 'profane' : 'unread',
    isAnonymous: await common.isAnonymous(feedbackInfo) ? 1 : 0,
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
