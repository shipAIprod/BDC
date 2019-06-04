const docClient = require('../helpers/DDBConnection');
const Clients = require('../helpers/Clients');
const Redis = require('redis');
const moment = require('moment-timezone');
const ddbMetric = require('../helpers/DDBMetric');
const cache = Redis.createClient({
  host: process.env.CACHE_URL || '127.0.0.1',
  port: process.env.CACHE_PORT || 6379
});

const voterCacheExpiryDefault = 31104000;
const votes = {};
const analytics = {};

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

  for (let category in analytics) {
    if (!analytics.hasOwnProperty(category)) continue;
    for (let optionId in analytics[category]) {
      if (!analytics[category].hasOwnProperty(optionId)) continue;
      if (!analytics[category][optionId]) continue;
      updateExpression += category + '.' + optionId + '=' + category + '.' + optionId + ' + :inc' + index + ',';
      attributeValues[':inc' + index] = +analytics[category][optionId];
      ++index;
    }
  }

  if (index > 1) {
    updateExpression = updateExpression.slice(0, -1);
  }

  return {
    TableName: "analytics-option-source",
    Key: {
      "pollId": +pollId
    },
    UpdateExpression: updateExpression,
    ExpressionAttributeValues: attributeValues,
    ReturnValues: "ALL_NEW"
  };
}

function updateAnalyticsByPollId(pollId, analytics, count) {
  docClient.update(getUpdateParams(pollId, analytics), function(err, data) {
    if (err) {
      console.log('Query to DDB failed @ updateAnalyticsByPollId', err);
    }
    console.log('Analytics updated', pollId, '-', new Date);
    /*
    TODO: Future feature, timeline
    insertToPollVoteAnalytics(count, pollId, function(error) {
      if (error) {
        console.log('Query to DDB failed @ insertToPollVoteAnalytics', err);
      }
    });
    */
  });
}

function broadcast(pollId) {
  // Notify clients
  Clients.broadcast('poll', pollId, 'results', {
    delta: true,
    set: votes[pollId]
  });
}

function injest(inputData, callback) {
  console.log('injest', inputData, '-', new Date);
  canVoteOnPoll(inputData, function(canVote) {
    if(!canVote) return callback(true);
    processVote(inputData, function(err) {
      callback(err);
    });
  });
}

function canVoteOnPoll(voteInfo, callback) {
  if (['FB', 'TW'].indexOf(voteInfo.source) !== -1 ||
      !voteInfo.pollInfo ||
      voteInfo.pollInfo.generalLimit === -1) return callback(true);

  const generalLimitPeriod = voteInfo.pollInfo.generalLimitPeriod || 'year';
  const timeZone = voteInfo.userInfo && voteInfo.userInfo.timeZone || 'UTC';
  const remainingVotingPeriod = moment().tz(timeZone).endOf(generalLimitPeriod).diff(moment().tz(timeZone), 'seconds');

  cache.get(voteInfo.voterId + '|' + voteInfo.pollInfo.pollId + '|votes', function(err, votes) {
    if (err) {
      console.log('Cache get failed', err);
      return callback(false);
    }
    votes = +votes;
    if (votes >= voteInfo.pollInfo.generalLimit) {
      return callback(false);
    }
    cache.incr(voteInfo.voterId + '|' + voteInfo.pollInfo.pollId + '|votes');
    cache.expire(voteInfo.voterId + '|' + voteInfo.pollInfo.pollId + '|votes', remainingVotingPeriod);
    cache.sadd(voteInfo.pollInfo.pollId + '|voters', voteInfo.voterId + '|' + voteInfo.pollInfo.pollId + '|votes');
    cache.expire(voteInfo.pollInfo.pollId + '|voters', remainingVotingPeriod);
    callback(true);
  });
}

function processVote(voteInfo, callback) {
  // TODO: SLS should be checking all of this, remove from here
  if (typeof voteInfo.optionId === 'undefined' ||
      typeof voteInfo.pollId === 'undefined' ||
      typeof voteInfo.source === 'undefined' ||
    (voteInfo.count && isNaN(Number(voteInfo.count)))) {
    console.log('Missing optionId/pollId or improper count');
    return callback(true);
  }

  voteInfo.count = +voteInfo.count || 1;

  // Setup aggregate votes container
  if (typeof votes[voteInfo.pollId] === 'undefined') {
    votes[voteInfo.pollId] = {};
  }
  if (typeof votes[voteInfo.pollId][voteInfo.optionId] === 'undefined') {
    votes[voteInfo.pollId][voteInfo.optionId] = 0;
  }

  // Setup votes per option container
  if (typeof analytics[voteInfo.pollId] === 'undefined') {
    analytics[voteInfo.pollId] = {
      Overall: {},
      FB: {},
      TW: {},
      SMS: {},
      CMS: {},
      WEB: {}
    };
  }

  if (typeof analytics[voteInfo.pollId].Overall['id' + voteInfo.optionId] === 'undefined') {
    analytics[voteInfo.pollId].Overall['id' + voteInfo.optionId] = 0;
    analytics[voteInfo.pollId].FB['id' + voteInfo.optionId] = 0;
    analytics[voteInfo.pollId].TW['id' + voteInfo.optionId] = 0;
    analytics[voteInfo.pollId].SMS['id' + voteInfo.optionId] = 0;
    analytics[voteInfo.pollId].CMS['id' + voteInfo.optionId] = 0;
    analytics[voteInfo.pollId].WEB['id' + voteInfo.optionId] = 0;
  }

  console.log('Incrementing', voteInfo.pollId, voteInfo.optionId, voteInfo.count);
  votes[voteInfo.pollId][voteInfo.optionId] += voteInfo.count;
  analytics[voteInfo.pollId].Overall['id' + voteInfo.optionId] += voteInfo.count;
  analytics[voteInfo.pollId][voteInfo.source]['id' + voteInfo.optionId] += voteInfo.count;
  callback(false);
}

function processVotes() {
  let polls = 0;
  for (let pollId in votes) {
    if (!votes.hasOwnProperty(pollId)) continue;
    polls++;

    // Notify clients
    broadcast(pollId);

    // Save analytics to DDB
    updateAnalyticsByPollId(pollId, analytics[pollId], votes[pollId]);

    delete analytics[pollId];
    delete votes[pollId];
  }
  //ddbMetric.put({tableName: 'analytics-option-source'}, polls);
}

module.exports = {
  onTick: processVotes,
  injest
};
