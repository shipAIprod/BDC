import { isUndefined } from 'lodash';
import Clients from '../helpers/clients';
import Cache from '../helpers/cache';
import utils from '../helpers/utils';
import common from '../helpers/common';
import AnalyticsOptionSource from '../models/analytics_option_source';
import PollVoter from '../models/poll_voter';
import database from '../lib/database';
import { Sequelize } from 'sequelize';

const votes = {};
const analytics = {};

const updateAnalyticsByPollId = async (voteInfo) => {
  const { pollId, source, optionId, rankingData = null } = voteInfo;
  const t = await database.transaction({
    isolationLevel: Sequelize.Transaction.ISOLATION_LEVELS.REPEATABLE_READ // or SERIALIZABLE
  });
  try {
    // CRITICAL: Use SELECT FOR UPDATE to lock the row
    // This prevents other transactions from reading until this one commits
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
      lock: t.LOCK.UPDATE, // This is the key - locks the row
    });

    console.log('updateAnalyticsByPollId: record found or created');

    // Update counters
    if (rankingData !== null && rankingData.length > 0) {
      rankingData.forEach((option) => {
        record[source] = {...record[source], [`id${option.optionId}`]: record[source][`id${option.optionId}`] += option.points};
        record.Overall = {...record.Overall, [`id${option.optionId}`]: record.Overall[`id${option.optionId}`] += option.points};
      });
    } else {
      record[source] = {...record[source], [`id${optionId}`]: record[source][`id${optionId}`] += 1};
      record.Overall = {...record.Overall, [`id${optionId}`]: record.Overall[`id${optionId}`] += 1};
    }

    console.log('updated record[source]:', record[source]);
    console.log('updated record.Overall:', record.Overall);

    // Save the updated record
    await record.save({ transaction: t });
    await t.commit();

    console.log('Analytics updated', pollId, '-', new Date());
  } catch (err) {
    await t.rollback();
    console.error('updateAnalyticsByPollId: ERROR in transaction rollback:', err);
    if (err.sql) {
      console.error('updateAnalyticsByPollId: SQL:', err.sql);
    }
    if (err.stack) {
      console.error('updateAnalyticsByPollId: Error stack:', err.stack);
    }
    throw err;
  }
};

const broadcast = async (voteInfo, isRankingPoll = false) => {
  const { pollId, optionId, rankingData = null } = voteInfo;
  try {
    console.log('isRankingPoll:', isRankingPoll);
    // Broadcast results event for chart updates
    // Send only the incremental vote (delta: true means frontend will sum it)
    const formattedVotes = {};
    if (isRankingPoll) {
      rankingData.forEach((option) => {
        formattedVotes['id' + option.optionId] = option.points;
      });
    } else {
      formattedVotes[optionId] = 1;
    }
    console.log('formattedVotes:', formattedVotes);
    await Clients.broadcast('poll', pollId, 'results', {
      delta: true,
      set: formattedVotes,
    });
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

  if (isRankingPoll) {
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

const processVotes = async (voteInfo, isRankingPoll = false) => {
  const { optionId, pollId, source} = voteInfo;
  console.log('processVotes optionId:', optionId, 'pollId:', pollId, 'source:', source);
    try {
      // Broadcast in the background - don't await it, don't let it block
      broadcast(voteInfo, isRankingPoll).catch((err) => {
        console.error('processVotes: Background broadcast error (non-fatal):', err.message);
      });

      // Save analytics in the background - don't await it, don't let it block
      await updateAnalyticsByPollId(voteInfo).catch((err) => {
        console.error('processVotes: Background updateAnalyticsByPollId error (non-fatal):', err.message);
      });

      console.log('processVotes: analytics completed, cleaning up');
      //delete analytics[pollId];
      //delete votes[pollId];
      console.log('processVotes: cleanup complete');
    } catch (err) {
      console.error('processVotes: Vote tick error:', err);
      console.error('processVotes: Error stack:', err.stack);
      // Sentry.captureException(err);
  }
  console.log('processVotes: COMPLETE');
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
  try {
    const isAnonymous = await common.isAnonymous({ pollId });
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

    let result;
    try {
      result = await PollVoter.create(voteData);
    } catch (createError) {
      console.error('insertToPollVoters: ERROR in PollVoter.create:', createError);
      if (createError.sql) {
        console.error('insertToPollVoters: SQL:', createError.sql);
      }
      if (createError.stack) {
        console.error('insertToPollVoters: Create error stack:', createError.stack);
      }
      throw createError;
    }
    return result;
  } catch (err) {
    console.error('insertToPollVoters ERROR CAUGHT:', err);
    throw err;
  }
};

const injest = async (inputData, isRankingPoll = false) => {
  try {
    console.log(`${new Date()}: Vote injest: [${JSON.stringify(inputData)}]`);
    // TODO: validate this logic because it is being validated in the publishToSNS
    const canVote = await Cache.canVoteOnPoll(inputData);
    if (!canVote) return canVote;

    await processVote(inputData, isRankingPoll);
    await insertToPollVoters(inputData);
    await processVotes(inputData, isRankingPoll);
    return true;
  } catch (err) {
    console.error('Error in injest:', err);
    throw err;
  }
};

export default {
  onTick: processVotes,
  injest,
};
