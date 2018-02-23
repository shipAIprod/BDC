const docClient = require('../helpers/DDBConnection');
const utils = require('../helpers/utils');
const async = require('async');

const DDBBatchLimit = 25;
const tableName = 'feedback';
let feedback = [];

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

function batchPut() {
  if(!feedback.length) return;
  var batches = [];
  while(feedback.length) {
    batches.push(feedback.splice(0, DDBBatchLimit));
  }
  executePut(batches, tableName);
}

function injest(inputData, callback) {
  if(!inputData.userInfo) return callback(true);
  processFeedback(inputData, function(err) {
    return callback(err);
  });
}

function processFeedback(feedbackInfo, callback) {
  if (!feedbackInfo.accountId || isNaN(+feedbackInfo.accountId) ||
      !feedbackInfo.userId || isNaN(+feedbackInfo.userId) ||
      !feedbackInfo.pollId || isNaN(+feedbackInfo.pollId) ||
      !feedbackInfo.accountIdType || !feedbackInfo.phoneNumber ||
      !feedbackInfo.source || !feedbackInfo.feedback) {
    console.log('Feedback message missing properties');
    return callback(true);
  }

  feedback.push({
    PutRequest: {
      Item: {
        "feedbackId": utils.uuidv4(),
        "userId": +feedbackInfo.userId,
        "accountId": +feedbackInfo.accountId,
        "accountIdType": feedbackInfo.accountIdType,
        "pollId": +feedbackInfo.pollId,
        "author": feedbackInfo.phoneNumber,
        "receivedTimeStamp": new Date().getTime(),
        "state": "unread",
        "source": feedbackInfo.source,
        "message": feedbackInfo.feedback
      }
    }
  });
  callback(false);
}

module.exports = {
  onTick: batchPut,
  injest
};