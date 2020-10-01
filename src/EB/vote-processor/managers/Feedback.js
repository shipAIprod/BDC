const docClient = require('../helpers/DDBConnection');
const Clients = require('../helpers/Clients');
const Cache = require('../helpers/Cache');
const utils = require('../helpers/utils');
const async = require('async');
const Filter = require('bad-words');

const DDBBatchLimit = 25;
const tableName = 'feedback';
let feedback = [];
const pollFeedback = {};
const userFeedback = {};
const filter = new Filter();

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
  for (const pollId of Object.keys(pollFeedback)) {
    broadcastPoll(pollId);
    delete pollFeedback[pollId];
  }
  console.log('notifyClients userFeedback', userFeedback);
  for (const accountName of Object.keys(userFeedback)) {
    broadcastUser(accountName);
    delete userFeedback[accountName];
  }
}

function broadcastPoll(pollId) {
  pollId !== -1 && Clients.broadcast('poll', pollId, 'feedback', {
    delta: true,
    set: pollFeedback[pollId]
  });
}

function broadcastUser(accountName) {
  Clients.broadcast('user', accountName, 'feedback', {
    delta: true,
    set: userFeedback[accountName]
  });
}

const isUserLevelFeatureEnabled = async (userId, featureName) => {
  const userInfo = await docClient.get({
    TableName: 'user-info',
    Key: {
      'userId': +userId
    }
  }).promise();
  return (userInfo.Item || {})[featureName];
};

const isPollLevelFeatureEnabled = async (pollId, featureName) => {
  const pollInfo = await docClient.get({
    TableName: 'poll',
    Key: {
      'pollId': +pollId
    }
  }).promise();
  return (pollInfo.Item || {})[featureName];
};

const isProfane = async (feedbackInfo) => {
  try {
    const profanityEnabled = (feedbackInfo || {}).pollId !== -1 ?
      await isPollLevelFeatureEnabled(feedbackInfo.pollId, 'profanityFilterEnabled') :
      await isUserLevelFeatureEnabled(feedbackInfo.userId, 'profanityFilterEnabled');
    return profanityEnabled && filter.isProfane(feedbackInfo.feedback);
  } catch (e) {
    console.log('isProfane function failed. Error:', e);
    return false;
  }
};

const isAnonymous = async (feedbackInfo) => {
  try {
    return ((feedbackInfo || {}).pollId !== -1 ?
      await isPollLevelFeatureEnabled(feedbackInfo.pollId, 'anonymityEnabled') :
      await isUserLevelFeatureEnabled(feedbackInfo.userId, 'anonymityEnabled'));
  } catch (e) {
    console.log('isAnonymous function failed. Error:', e);
    return false;
  }
};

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
  const { accountName } = feedbackInfo;

  const item = feedbackInfo.parentFeedbackId ?
    {
      feedbackId: feedbackId,
      parentFeedbackId: feedbackInfo.parentFeedbackId,
      accountId: +feedbackInfo.accountId,
      message: feedbackInfo.feedback,
      receivedTimeStamp: timeReceived
    } :
    {
      feedbackId: feedbackId,
      userId: +feedbackInfo.userId,
      accountId: +feedbackInfo.accountId,
      accountIdType: feedbackInfo.accountIdType,
      pollId: +feedbackInfo.pollId,
      author: feedbackInfo.voterId,
      receivedTimeStamp: timeReceived,
      state: await isProfane(feedbackInfo) ? 'profane' : 'unread',
      isAnonymous: await isAnonymous(feedbackInfo) ? 1 : 0,
      source: feedbackInfo.source,
      message: feedbackInfo.feedback,
      authorName: feedbackInfo.authorName || '',
      authorEmail: feedbackInfo.authorEmail || '',
      type: feedbackInfo.feedbackType || '',
      voteCount: feedbackInfo.voteCount || 0
    };
  console.log('item', item);
  feedback.push({
    PutRequest: {
      Item: item
    }
  });

  !pollFeedback[+feedbackInfo.pollId] && (pollFeedback[+feedbackInfo.pollId] = []);
  accountName && !userFeedback[accountName] && (userFeedback[accountName] = []);

  feedbackInfo.pollId !== -1 && pollFeedback[+feedbackInfo.pollId].push({
    feedbackId: feedbackId,
    pollId: +feedbackInfo.pollId,
    receivedTimeStamp: timeReceived,
    state: await isProfane(feedbackInfo) ? 'profane' : 'unread',
    isAnonymous: await isAnonymous(feedbackInfo) ? 1 : 0,
    source: feedbackInfo.source,
    message: feedbackInfo.feedback
  });

  accountName && userFeedback[accountName].push({
    action: feedbackInfo.parentFeedbackId ? 'reply' : 'submit',
    feedbackId: feedbackId,
    receivedTimeStamp: timeReceived,
    author: feedbackInfo.voterId,
    authorName: feedbackInfo.authorName || '',
    parentFeedbackId: feedbackInfo.parentFeedbackId,
    state: await isProfane(feedbackInfo) ? 'profane' : 'unread',
    isAnonymous: await isAnonymous(feedbackInfo) ? 1 : 0,
    message: feedbackInfo.feedback
  });
  console.log('did you push? userFeedback', userFeedback);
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
