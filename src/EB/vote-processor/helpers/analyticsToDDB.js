const async = require('async');
const docClient = require('./DDBConnection');
const DDBBatchLimit = 25;

function insertToPollVoteAnalytics(count, pollId, callback) {
  const dateTime = new Date();
  const timestamp = dateTime.setSeconds(0, 0);
  const params = {
    TableName: "poll-vote-analytics",
    Key: {
      "pollId": +pollId,
      "timestamp": timestamp
    },
    UpdateExpression: "add voteCount :inc",
    ExpressionAttributeValues: {
      ':inc': +count || 1,
    },
    ReturnValues: "ALL_NEW"
  };

  docClient.update(params, function(err, data) {
    if (err) {
      return callback('Query to DDB failed @ insertToPollVoteAnalytics');
    }
    return callback(null, 'updated poll-vote-analytics');
  });
}

function getUpdateParams(pollId, analytics) {
  let updateExpression = 'set ';
  let attributeValues = {};
  let index = 1;

  for (let optionId in analytics) {
    if (!analytics.hasOwnProperty(optionId)) continue;
    for (let category in analytics[optionId]) {
      if (!analytics[optionId].hasOwnProperty(category)) continue;
      if(!analytics[optionId][category]) continue;
      updateExpression += optionId + '.' + category + '=' + optionId + '.' + category + ' + :inc' + index + ',';
      attributeValues[':inc' + index] = +analytics[optionId][category];
      ++index;
    }
  }

  if(index > 1) {
    updateExpression = updateExpression.slice(0, -1);
  }

  return {
    TableName: "analytics-option-source",
    Key: {
      "pollId": +pollId
    },
    UpdateExpression: updateExpression,
    ExpressionAttributeValues: attributeValues,
    ReturnValues: "UPDATED_NEW"
  };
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

function updateAnalyticsByPollId(pollId, analytics, count) {
  docClient.update(getUpdateParams(pollId, analytics), function(err, data) {
    if (err) {
      console.log('Query to DDB failed @ updateAnalyticsByPollId', err);
    }
    insertToPollVoteAnalytics(count, pollId, function(error) {
      if (error) {
        console.log('Query to DDB failed @ insertToPollVoteAnalytics', err);
      }
      console.log('Options incremented');
    });
  });
}

function batchPutFeedback(feedbackData) {
  var batches = [];
  while(feedbackData.length) {
    batches.push(feedbackData.splice(0, DDBBatchLimit));
  }
  executePut(feedbackData, 'feedback');
}

module.exports = {
  saveVotes: updateAnalyticsByPollId,
  saveFeedbacks: batchPutFeedback
};