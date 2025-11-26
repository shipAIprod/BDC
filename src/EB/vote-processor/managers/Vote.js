const { isUndefined, isNaN } = require('lodash');
const Sentry = require('@sentry/node');

const Clients = require('../helpers/clients');
const Cache = require('../helpers/cache');
const utils = require('../helpers/utils');
const common = require('../helpers/common');
const AnalyticsOptionSource = require('../../../models/analytics_option_source');
const PollVoter = require('../../../models/poll_voter');
const database = require('../../../lib/database');

const votes = {};
const analytics = {};

const updateAnalyticsByPollId = async (pollId, analytics, count) => {
  const t = await database.transaction();
  try {
    // Find existing record or create new one
    let [record] = await AnalyticsOptionSource.findOrCreate({
      where: { pollId: +pollId },
      defaults: {
        Overall: {},
        FB: {},
        TW: {},
        SMS: {},
        CMS: {},
        WEB: {},
      },
      transaction: t,
    });

    // Update each category's counters
    for (let category in analytics) {
      for (let optionId in analytics[category]) {
        if (analytics[category][optionId]) {
          const currentValue =
            (record[category] && record[category][optionId]) || 0;
          record[category] = {
            ...record[category],
            [optionId]: currentValue + analytics[category][optionId],
          };
        }
      }
    }

    // Save the updated record
    await record.save({ transaction: t });
    await t.commit();

    console.log('Analytics updated', pollId, '-', new Date());
  } catch (err) {
    await t.rollback();
    throw err;
  }
};

const broadcast = async (pollId) => {
  await Clients.broadcast('poll', pollId, 'results', {
    delta: true,
    set: votes[pollId],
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
  console.log('~~~~~~~~~~~~~~~~~~~~~~ EB: processVote for pollId:', voteInfo.pollId, 'and optionId:', voteInfo.optionId, 'before isRankingPoll:', voteInfo.isRankingPoll, '~~~~~~~~~~~~~~~~~~~~~~');
  const { optionId, pollId, source, count: _count } = voteInfo;

  const count = +_count || 1;

  // TODO: SLS should be checking all of this, remove from here
  if (isUndefined(optionId) || isUndefined(pollId) || isUndefined(source)) {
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
      WEB: {},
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
      // Sentry.captureException(err);
    }
  }
  //ddbMetric.put({tableName: 'analytics-option-source'}, polls);
};

const insertToPollVoters = async ({
  voterId,
  source,
  pollId,
  optionId,
  feedback: optionText,
  dateTime,
}) => {
  const isAnonymous = await common.isAnonymous({ pollId });

  return PollVoter.create({
    voteId: utils.uuidv4(),
    optionId,
    pollId,
    voterId,
    dateTime,
    source,
    optionText,
    isAnonymous: isAnonymous ? 1 : 0,
  });
};

const injest = async (inputData) => {
  console.log(`${new Date()}: Vote injest: [${JSON.stringify(inputData)}]`);
  const canVote = await Cache.canVoteOnPoll(inputData);
  if (!canVote) return;

  processVote(inputData);
  await insertToPollVoters(inputData);
};

module.exports = {
  onTick: processVotes,
  injest,
};
