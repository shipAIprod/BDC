import { isUndefined } from 'lodash';
import Clients from '../helpers/clients';
import Cache from '../helpers/cache';
import utils from '../helpers/utils';
import common from '../helpers/common';
import AnalyticsOptionSource from '../models/analytics_option_source';
import PollVoter from '../models/poll_voter';
import database from '../lib/database';
import { Sequelize } from 'sequelize';
import Redis from 'redis';
import { promisify } from 'util';

const votes = {};
const analytics = {};

// Create Redis client for analytics (reuse existing connection if possible)
const host = process.env.CACHE_URL;
const port = process.env.CACHE_PORT;
const analyticsCache = Cache.cache;

// Promisify Redis methods
const incrAsync = promisify(analyticsCache.incr).bind(analyticsCache);
const incrbyAsync = promisify(analyticsCache.incrby).bind(analyticsCache);
const saddAsync = promisify(analyticsCache.sadd).bind(analyticsCache);
const smembersAsync = promisify(analyticsCache.smembers).bind(analyticsCache);
const getAsync = promisify(analyticsCache.get).bind(analyticsCache);
const keysAsync = promisify(analyticsCache.keys).bind(analyticsCache);
const delAsync = promisify(analyticsCache.del).bind(analyticsCache);

/**
 * Update analytics using Redis counters (fast, no DB connection)
 * This replaces the slow DB transaction with fast Redis increments
 */
const updateAnalyticsByPollIdRedis = async (voteInfo) => {
  const { pollId, source, optionId, rankingData = null } = voteInfo;
  const startTime = Date.now();

  console.log(`[Analytics Redis] Starting increment for pollId: ${pollId}, source: ${source}, optionId: ${optionId}`);

  try {
    if (rankingData !== null && rankingData.length > 0) {
      // For ranking polls, increment multiple option counters with points
      for (const option of rankingData) {
        const optionKey = `id${option.optionId}`;
        const points = option.points || 1;
        // Increment source-specific counter (e.g., WEB) by points
        await incrbyAsync(`analytics:${pollId}:${source}:${optionKey}`, points);
        // Increment Overall counter (same value)
        await incrbyAsync(`analytics:${pollId}:Overall:${optionKey}`, points);
      }
      console.log(`[Analytics Redis] Incrementing ranking poll with ${rankingData.length} options`);
    } else {
      // For regular polls, single option increment
      const optionKey = `id${optionId}`;
      // Increment source-specific counter (e.g., WEB)
      await incrAsync(`analytics:${pollId}:${source}:${optionKey}`);
      // Increment Overall counter (same value)
      await incrAsync(`analytics:${pollId}:Overall:${optionKey}`);
      console.log(`[Analytics Redis] Incrementing regular poll - key: analytics:${pollId}:${source}:id${optionId}`);
    }

    // Mark this poll as needing sync to DB
    await saddAsync('analytics:polls:needs_sync', pollId.toString());
    console.log(`[Analytics Redis] Marked poll ${pollId} for sync`);

    const duration = Date.now() - startTime;
    if (duration > 10) {
      console.log(`[Analytics Redis] Slow increment: ${duration}ms for poll ${pollId}`);
    }

  } catch (err) {
    console.error('updateAnalyticsByPollIdRedis: ERROR:', err);
    console.error('updateAnalyticsByPollIdRedis: Redis may not be connected');
    // Don't throw - Redis errors shouldn't block vote processing
    // Analytics will be synced on next background job run
  }
};

/**
 * Background job: Sync Redis counters to database
 * Runs every 5 seconds, batches all updates efficiently
 */
const syncAnalyticsToDB = async () => {
  const startTime = Date.now();
  let pollsSynced = 0;
  let errors = 0;

  try {
    // Get all polls that need syncing
    const pollsToSync = await smembersAsync('analytics:polls:needs_sync');

    if (!pollsToSync || pollsToSync.length === 0) {
      return; // Nothing to sync
    }

    // Process polls in batches to avoid overwhelming DB
    const BATCH_SIZE = 10; // Process 10 polls at a time
    for (let i = 0; i < pollsToSync.length; i += BATCH_SIZE) {
      const batch = pollsToSync.slice(i, i + BATCH_SIZE);

      await Promise.all(batch.map(async (pollId) => {
        try {
          await syncSinglePollAnalytics(pollId);
          pollsSynced++;
        } catch (err) {
          console.error(`syncAnalyticsToDB: Error syncing poll ${pollId}:`, err);
          errors++;
        }
      }));
    }

    // Clear the sync set after processing
    if (pollsSynced > 0) {
      await delAsync('analytics:polls:needs_sync');
    }

    const duration = Date.now() - startTime;
    if (pollsSynced > 0 || errors > 0) {
      console.log(`[Analytics Sync] Synced ${pollsSynced} polls, ${errors} errors, ${duration}ms`);
    }

  } catch (err) {
    console.error('syncAnalyticsToDB: ERROR:', err);
  }
};

/**
 * Sync analytics for a single poll from Redis to DB
 * Uses atomic SQL UPDATE to merge Redis counters with DB values
 */
const syncSinglePollAnalytics = async (pollId) => {
  try {
    // Get all Redis keys for this poll
    const pattern = `analytics:${pollId}:*`;
    const keys = await keysAsync(pattern);

    if (!keys || keys.length === 0) {
      return; // No counters for this poll
    }

    // Parse keys and aggregate counters
    // Key format: analytics:{pollId}:{source}:{optionKey}
    const counters = {
      Overall: {},
      FB: {},
      TW: {},
      SMS: {},
      CMS: {},
      WEB: {},
    };

    // Get all counter values from Redis
    const values = await Promise.all(keys.map(async (key) => {
      const value = await getAsync(key);
      return { key, value: parseInt(value || '0', 10) };
    }));

    // Aggregate counters by source and option
    // Note: Overall is stored separately in Redis but should equal sum of all sources
    const sourceCounters = {
      FB: {},
      TW: {},
      SMS: {},
      CMS: {},
      WEB: {},
    };
    const overallCounters = {};

    for (const { key, value } of values) {
      // Parse: analytics:{pollId}:{source}:{optionKey}
      const parts = key.split(':');
      if (parts.length === 4) {
        const source = parts[2]; // FB, TW, SMS, CMS, WEB, Overall
        const optionKey = parts[3]; // id123

        if (source === 'Overall') {
          overallCounters[optionKey] = (overallCounters[optionKey] || 0) + value;
        } else if (sourceCounters[source]) {
          sourceCounters[source][optionKey] = (sourceCounters[source][optionKey] || 0) + value;
        }
      }
    }

    // Use transaction for atomic updates
    const t = await database.transaction();

    try {
      // Update each source and its contribution to Overall
      // For each source, update both the source column and Overall
      for (const source of ['FB', 'TW', 'SMS', 'CMS', 'WEB']) {
        for (const [optionKey, incrementValue] of Object.entries(sourceCounters[source])) {
          if (incrementValue > 0) {
            // Update source and Overall in one atomic operation
            await database.query(`
              INSERT INTO analytics_option_source (pollId, \`${source}\`, Overall, createdAt, updatedAt)
              VALUES (?, JSON_SET('{}', '$.${optionKey}', ?), JSON_SET('{}', '$.${optionKey}', ?), NOW(), NOW())
              ON DUPLICATE KEY UPDATE
                \`${source}\` = JSON_SET(COALESCE(\`${source}\`, '{}'), '$.${optionKey}',
                  COALESCE(JSON_EXTRACT(\`${source}\`, '$.${optionKey}'), 0) + ?),
                Overall = JSON_SET(COALESCE(Overall, '{}'), '$.${optionKey}',
                  COALESCE(JSON_EXTRACT(Overall, '$.${optionKey}'), 0) + ?),
                updatedAt = NOW()
            `, {
              replacements: [pollId, incrementValue, incrementValue, incrementValue, incrementValue],
              transaction: t
            });
          }
        }
      }

      // Handle Overall-only increments (should be rare, but handle for safety)
      // These are increments that came directly to Overall without a source
      for (const [optionKey, overallIncrement] of Object.entries(overallCounters)) {
        const sourceIncrement = Object.values(sourceCounters).reduce((sum, source) => {
          return sum + (source[optionKey] || 0);
        }, 0);

        // If Overall increment is greater than sum of sources, add the difference
        const diff = overallIncrement - sourceIncrement;
        if (diff > 0) {
          await database.query(`
            INSERT INTO analytics_option_source (pollId, Overall, createdAt, updatedAt)
            VALUES (?, JSON_SET('{}', '$.${optionKey}', ?), NOW(), NOW())
            ON DUPLICATE KEY UPDATE
              Overall = JSON_SET(COALESCE(Overall, '{}'), '$.${optionKey}',
                COALESCE(JSON_EXTRACT(Overall, '$.${optionKey}'), 0) + ?),
              updatedAt = NOW()
          `, {
            replacements: [pollId, diff, diff],
            transaction: t
          });
        }
      }

      await t.commit();

      // Clear Redis counters after successful sync (optional - can keep for real-time reads)
      // Uncomment if you want to clear after sync:
      // await Promise.all(keys.map(key => delAsync(key)));

    } catch (err) {
      await t.rollback();
      throw err;
    }

  } catch (err) {
    console.error(`syncSinglePollAnalytics: Error for poll ${pollId}:`, err);
    throw err;
  }
};

// Start background sync job (every 5 seconds)
const SYNC_INTERVAL_MS = 5000; // 5 seconds
let syncJobRunning = false;

setInterval(async () => {
  if (syncJobRunning) {
    return; // Skip if previous sync still running
  }

  syncJobRunning = true;
  try {
    await syncAnalyticsToDB();
  } catch (err) {
    console.error('Analytics sync job error:', err);
  } finally {
    syncJobRunning = false;
  }
}, SYNC_INTERVAL_MS);

console.log(`[Analytics] Background sync job started (every ${SYNC_INTERVAL_MS}ms)`);

// Keep old function name for compatibility, but use Redis version
const updateAnalyticsByPollId = updateAnalyticsByPollIdRedis;

const broadcast = async (voteInfo, isRankingPoll = false) => {
  const { pollId, optionId, rankingData = null } = voteInfo;
  try {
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

  votes[pollId][optionId] += count;
  analytics[pollId].Overall[optionKey] += count;
  analytics[pollId][source][optionKey] += count;
};

const processVotes = async (voteInfo, isRankingPoll = false) => {
    console.log('Executing processVotes');
    try {
      // Broadcast in the background - don't await it, don't let it block
      broadcast(voteInfo, isRankingPoll).catch((err) => {
        console.error('processVotes: Background broadcast error (non-fatal):', err.message);
      });

      // Save analytics in the background - don't await it, don't let it block
      await updateAnalyticsByPollId(voteInfo).catch((err) => {
        console.error('processVotes: Background updateAnalyticsByPollId error (non-fatal):', err.message);
      });

    } catch (err) {
      console.error('processVotes: Vote tick error:', err);
      console.error('processVotes: Error stack:', err.stack);
      // Sentry.captureException(err);
  }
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
