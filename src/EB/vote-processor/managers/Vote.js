const { isUndefined, isNaN } = require('lodash');
const Sentry = require('@sentry/node');

const docClient = require('../helpers/DDBConnection');
const Clients = require('../helpers/Clients');
const Cache = require('../helpers/Cache');
const utils = require('../helpers/utils');
const common = require('../helpers/common');

const votes = {};
const analytics = {};

const getUpdateParams = (pollId, analytics) => {
  let updateExpression = 'set ';
  const attributeValues = {};
  let index = 1;

  for (let category in analytics) {
    for (let optionId in analytics[category]) {
      if (analytics[category][optionId]) {
        updateExpression += `${category}.${optionId}=${category}.${optionId} + :inc${index},`;
        attributeValues[`:inc${index}`] = +analytics[category][optionId];
        ++index;
      }
    }
  }

  if (index > 1) {
    updateExpression = updateExpression.slice(0, -1);
  }

  return {
    TableName: 'analytics-option-source',
    Key: {
      pollId: +pollId
    },
    UpdateExpression: updateExpression,
    ExpressionAttributeValues: attributeValues,
    ReturnValues: 'ALL_NEW'
  };
};

const updateAnalyticsByPollId = async (pollId, analytics, count) => {
  await docClient
    .update(getUpdateParams(pollId, analytics))
    .promise();
  console.log('Analytics updated', pollId, '-', new Date);
  /*
    TODO: Future feature, timeline
    insertToPollVoteAnalytics(count, pollId, function(error) {
      if (error) {
        console.log('Query to DDB failed @ insertToPollVoteAnalytics', err);
      }
    });
    */
};

const broadcast = async (pollId) => {
  await Clients.broadcast('poll', pollId, 'results', {
    delta: true,
    set: votes[pollId]
  });
};

/**
 * @param {Object} voteInfo
 * @param {Number} voteInfo.optionId
 * @param {Number} voteInfo.pollId
 * @param {String} voteInfo.source
 * @param {Number} voteInfo.count
 */
const processVote = (voteInfo) => {
  const {
    optionId,
    pollId,
    source,
    count: _count,
  } = voteInfo;

  const count = +_count;

  // TODO: SLS should be checking all of this, remove from here
  if (
    isUndefined(optionId) || isUndefined(pollId)
    || isUndefined(source) || isNaN(count)
  ) {
    console.log('Missing optionId/pollId or improper count');
    return;
  }

  // voteInfo.count = +voteInfo.count || 1;

  // Setup aggregate votes container
  if (isUndefined(votes[pollId])) votes[pollId] = {};
  if (isUndefined(votes[pollId][optionId])) votes[pollId][optionId] = 0;

  // Setup votes per option container
  if (isUndefined(analytics[pollId])) {
    analytics[pollId] = {
      Overall: {},
      FB: {},
      TW: {},
      SMS: {},
      CMS: {},
      WEB: {}
    };
  }

  const optionKey = `id${optionId}`;

  if (isUndefined(analytics[pollId].Overall[optionKey])) {
    analytics[pollId].Overall[optionKey] = 0;
    analytics[pollId].FB[optionKey] = 0;
    analytics[pollId].TW[optionKey] = 0;
    analytics[pollId].SMS[optionKey] = 0;
    analytics[pollId].CMS[optionKey] = 0;
    analytics[pollId].WEB[optionKey] = 0;
  }

  console.log('Incrementing', pollId, optionId, count);
  votes[pollId][optionId] += count;
  analytics[pollId].Overall[optionKey] += count;
  analytics[pollId][source][optionKey] += count;
};

const processVotes = async () => {
  // let polls = 0;
  for (let pollId in votes) {
    // polls++;

    // Notify clients
    try {
      await broadcast(pollId);

      // Save analytics to DDB
      await updateAnalyticsByPollId(pollId, analytics[pollId], votes[pollId]);
  
      delete analytics[pollId];
      delete votes[pollId];
    } catch (err) {
      console.log('Vote tick error:', err);
      Sentry.captureException(err);
    }
  }
  //ddbMetric.put({tableName: 'analytics-option-source'}, polls);
};

const insertToPollVoters = async ({ voterId, source, pollId, optionId, feedback: optionText, dateTime }) =>
  docClient.put({
    TableName: 'poll-voters',
    Item: {
      voteId: utils.uuidv4(),
      optionId,
      pollId,
      voterId,
      dateTime,
      source,
      optionText,
      isAnonymous: await common.isAnonymous({ pollId }) ? 1 : 0,
    }
  }).promise();

const injest = async (inputData) => {
  console.log(`${new Date()}: Vote injest: [${JSON.stringify(inputData)}]`);
  const canVote = await Cache.canVoteOnPoll(inputData);
  if (!canVote) return;

  processVote(inputData);
  await insertToPollVoters(inputData);
};

module.exports = {
  onTick: processVotes,
  injest
};
