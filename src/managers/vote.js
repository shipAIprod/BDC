import { isUndefined } from 'lodash';
import Clients from '../helpers/clients';
import Cache from '../helpers/cache';
import utils from '../helpers/utils';
import common from '../helpers/common';
import AnalyticsOptionSource from '../models/analytics_option_source';
import PollVoter from '../models/poll_voter';
import database from '../lib/database';

const votes = {};
const analytics = {};

const updateAnalyticsByPollId = async (pollId, analytics, count) => {
  console.log('updateAnalyticsByPollId: START for pollId:', pollId);
  const t = await database.transaction();
  console.log('updateAnalyticsByPollId: transaction started');
  try {
    console.log('updateAnalyticsByPollId: finding or creating record');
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

    console.log('updateAnalyticsByPollId: record found or created');

    // Update each category's counters
    for (let category in analytics) {
      for (let optionId in analytics[category]) {
        if (analytics[category][optionId]) {
          const dbCurrentValue = (record[category] && record[category][optionId]) || 0;
          console.log('updateAnalyticsByPollId: updating category:', category, ' ||||| optionId:', optionId, '||||| dbCurrentValue:', dbCurrentValue, '||||| analytics[category][optionId]:', analytics[category][optionId]);
          record[category] = {
            ...record[category],
            [optionId]: dbCurrentValue + analytics[category][optionId],
          };
        }
      }
    }

    // Save the updated record
    console.log('updateAnalyticsByPollId: saving record');
    await record.save({ transaction: t });
    await t.commit();

    console.log('updateAnalyticsByPollId: record saved');
    console.log('Analytics updated', pollId, '-', new Date());
  } catch (err) {
    await t.rollback();
    console.error('updateAnalyticsByPollId: ERROR in transaction rollback:', err);
    console.error('updateAnalyticsByPollId: Error name:', err.name);
    console.error('updateAnalyticsByPollId: Error message:', err.message);
    if (err.sql) {
      console.error('updateAnalyticsByPollId: SQL:', err.sql);
    }
    if (err.stack) {
      console.error('updateAnalyticsByPollId: Error stack:', err.stack);
    }
    throw err;
  }
};

const broadcast = async (pollId) => {
  console.log('broadcast: START for pollId:', pollId);
  console.log('broadcast: votes data:', JSON.stringify(votes[pollId], null, 2));
  try {
    // Broadcast results event for chart updates
    console.log('broadcast: Sending results event for pollId:', pollId);
    await Clients.broadcast('poll', pollId, 'results', {
      delta: true,
      set: votes[pollId],
    });

    // Broadcast change event for presentation mode updates
    console.log('🔥 BACKEND: Sending change event for pollId:', pollId);
    console.log('🔥 BACKEND: Change event data:', JSON.stringify(votes[pollId], null, 2));
    await Clients.broadcast('poll', pollId, 'change', {
      delta: true,
      set: votes[pollId],
    });

    console.log('broadcast: SUCCESS for pollId:', pollId);
  } catch (err) {
    // Don't throw - websocket errors shouldn't crash the vote processing
    console.error('broadcast: ERROR (non-fatal):', err.message);
    console.log('broadcast: Continuing despite websocket error');
  }
};

const processRankingPollVote = async (voteInfo) => {
  let { pollId, rankingData } = voteInfo;
  console.log('Processing ranking poll vote with data:', rankingData);

  // For now, we only support one question per ranking poll
  const question = voteInfo.pollInfo && voteInfo.pollInfo.questions && voteInfo.pollInfo.questions.length > 0 ? voteInfo.pollInfo.questions[0] : null;
  const questionId = question ? question.id : null;

  if (questionId === null) {
    console.log('No questionId found for pollId:', pollId);
    return;
  }

  // How many options are in the ranking poll?
  const amountOfOptions = question.options && question.options.length > 0 ? question.options.length : 0;
  if (amountOfOptions === 0) {
    console.log('No options found for questionId:', questionId);
    return;
  }

  const pointsMapping = {};

  for (let i = 0; i <= amountOfOptions; i++) {
    pointsMapping[i] = amountOfOptions - i;
    // Example: amountOfOptions = 3, pointsMapping = { 0: 3, 1: 2, 2: 1 }
  }

  // Setup aggregate votes container
  if (isUndefined(votes[pollId])) votes[pollId] = {};

  // Map the points assigned per option to the rankingData
  rankingData.forEach((option, index) => {
    option.points = pointsMapping[index];
    if (isUndefined(votes[pollId][option.optionId])) votes[pollId][option.optionId] = 0;
  });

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

  rankingData.forEach((option) => {
    const optionKey = `id${option.optionId}`;
    if (isUndefined(analytics[pollId].Overall[optionKey])) {
      analytics[pollId].Overall[optionKey] = 0;
      analytics[pollId].FB[optionKey] = 0;
      analytics[pollId].TW[optionKey] = 0;
      analytics[pollId].SMS[optionKey] = 0;
      analytics[pollId].CMS[optionKey] = 0;
      analytics[pollId].WEB[optionKey] = 0;
    }

    console.log('Incrementing', pollId, option.optionId, option.points);
    votes[pollId][option.optionId] += option.points;
    analytics[pollId].Overall[optionKey] += option.points;
    // TODO: hardcoded to WEB or receiving source?
    analytics[pollId]['WEB'][optionKey] += option.points;
  });
};

/**
 * @param {Object} voteInfo
 * @param {Number} voteInfo.optionId
 * @param {Number} voteInfo.pollId
 * @param {String} voteInfo.source
 * @param {Number} voteInfo.count
 */
const processVote = async (voteInfo, isRankingPoll) => {
  const { optionId, pollId, source, count: _count } = voteInfo;
  const count = +_count || 1;

  console.log('~~~~~~~~~~~~~~~~~~~~~~ processVote for pollId:', pollId, 'and optionId:', optionId, 'before isRankingPoll:', isRankingPoll, '~~~~~~~~~~~~~~~~~~~~~~');
  console.log('_count:', _count);
  console.log('count:', count);

  if (isRankingPoll) {
    console.log('Processing ranking poll vote with data:', voteInfo.rankingData);
    await processRankingPollVote(voteInfo);
    return;
  }

  // TODO: SLS should be checking all of this, remove from here
  if (isUndefined(optionId) || isUndefined(pollId) || isUndefined(source)) {
    console.log('Missing optionId/pollId or improper count');
    return;
  }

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
  console.log('processVotes: START');
  console.log('processVotes: votes object:', JSON.stringify(votes, null, 2));
  // let polls = 0;
  for (let pollId in votes) {
    console.log('processVotes: processing pollId:', pollId);
    // polls++;

    try {
      // Broadcast in the background - don't await it, don't let it block
      console.log('processVotes: triggering broadcast (fire-and-forget)');
      broadcast(pollId).catch((err) => {
        console.error('processVotes: Background broadcast error (non-fatal):', err.message);
      });

      // Save analytics in the background - don't await it, don't let it block
      console.log('processVotes: triggering updateAnalyticsByPollId (fire-and-forget)');
      updateAnalyticsByPollId(pollId, analytics[pollId], votes[pollId])
        .then(() => {
          console.log('processVotes: analytics completed, cleaning up');
          delete analytics[pollId];
          delete votes[pollId];
          console.log('processVotes: cleanup complete');
        })
        .catch((err) => {
          console.error('processVotes: Background analytics error (non-fatal):', err.message);
          // Still cleanup even if analytics fails
          console.log('processVotes: analytics failed, cleaning up anyway');
          delete analytics[pollId];
          delete votes[pollId];
          console.log('processVotes: cleanup complete after error');
        });
    } catch (err) {
      console.error('processVotes: Vote tick error:', err);
      console.error('processVotes: Error stack:', err.stack);
      // Sentry.captureException(err);
    }
  }
  console.log('processVotes: COMPLETE');
  //ddbMetric.put({tableName: 'analytics-option-source'}, polls);
};

const insertToPollVoters = async ({
  voterId,
  source,
  pollId,
  optionId,
  feedback: optionText,
  dateTime,
  rankingData,
}) => {
  console.log('insertToPollVoters: START - rankingData:', rankingData);

  try {
    console.log('insertToPollVoters: calling isAnonymous');
    const isAnonymous = await common.isAnonymous({ pollId });
    console.log('insertToPollVoters: isAnonymous result:', isAnonymous);

    console.log('insertToPollVoters: preparing data for PollVoter.create');
    const voteData = {
      voteId: utils.uuidv4(),
      optionId: optionId || null,
      pollId,
      voterId,
      dateTime,
      source,
      optionText,
      rankingData: rankingData || null,
      isAnonymous: isAnonymous ? 1 : 0,
    };
    console.log('insertToPollVoters: voteData prepared:', JSON.stringify(voteData, null, 2));

    console.log('insertToPollVoters: calling PollVoter.create');
    let result;
    try {
      result = await PollVoter.create(voteData);
      console.log('insertToPollVoters: PollVoter.create completed');
    } catch (createError) {
      console.error('insertToPollVoters: ERROR in PollVoter.create:', createError);
      console.error('insertToPollVoters: Create error name:', createError.name);
      console.error('insertToPollVoters: Create error message:', createError.message);
      if (createError.sql) {
        console.error('insertToPollVoters: SQL:', createError.sql);
      }
      if (createError.stack) {
        console.error('insertToPollVoters: Create error stack:', createError.stack);
      }
      throw createError;
    }
    console.log('insertToPollVoters: SUCCESS - created vote:', result.voteId);
    return result;
  } catch (err) {
    console.error('insertToPollVoters ERROR CAUGHT:', err);
    console.error('Error message:', err.message);
    console.error('Error stack:', err.stack);
    throw err;
  }
};

const injest = async (inputData, isRankingPoll = false) => {
  try {
    console.log(`${new Date()}: Vote injest: [${JSON.stringify(inputData)}]`);
    console.log('~~~~~~~~~~~~~~~~~~~~~~ injest ~~~~~~~~~~~~~~~~~~~~~~');
    console.log('isRankingPoll:', isRankingPoll);
    const canVote = await Cache.canVoteOnPoll(inputData);
    console.log('🚀 ~ injest ~ canVote:', canVote);
    // if (!canVote) return canVote;

    console.log('injest: calling processVote');
    await processVote(inputData, isRankingPoll);
    console.log('injest: processVote complete');

    console.log('injest: calling insertToPollVoters');
    await insertToPollVoters(inputData);
    console.log('injest: insertToPollVoters complete');

    console.log('injest: calling processVotes');
    await processVotes();
    console.log('injest: processVotes complete');

    console.log('injest: returning canVote:', canVote);
    return true;
  } catch (err) {
    console.error('Error in injest:', err);
    console.error('Error stack:', err.stack);
    console.error('Input data:', JSON.stringify(inputData, null, 2));
    throw err;
  }
};

export default {
  onTick: processVotes,
  injest,
};
