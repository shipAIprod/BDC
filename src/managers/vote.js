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
import Redlock from 'redlock';
import { buildVotePayload, validateForInsert } from '../lib/votePayload';

const votes = {};
const analytics = {};

// Create Redis client for analytics (reuse existing connection if possible)
const host = process.env.CACHE_URL;
const port = process.env.CACHE_PORT;
const analyticsCache = Cache.cache;

// Initialize Redlock for distributed locking
const redlock = new Redlock([analyticsCache], {
  driftFactor: 0.01,
  retryCount: 0,
  retryDelay: 200,
  retryJitter: 200,
});

redlock.on('clientError', (err) => {
  console.error('[Analytics Redlock] Client error:', err);
});

// Promisify Redis methods
const incrAsync = promisify(analyticsCache.incr).bind(analyticsCache);
const incrbyAsync = promisify(analyticsCache.incrby).bind(analyticsCache);
const decrbyAsync = promisify(analyticsCache.decrby).bind(analyticsCache);
const saddAsync = promisify(analyticsCache.sadd).bind(analyticsCache);
const smembersAsync = promisify(analyticsCache.smembers).bind(analyticsCache);
const getAsync = promisify(analyticsCache.get).bind(analyticsCache);
const keysAsync = promisify(analyticsCache.keys).bind(analyticsCache);
const delAsync = promisify(analyticsCache.del).bind(analyticsCache);
const evalAsync = promisify(analyticsCache.eval).bind(analyticsCache);
const publishAsync = promisify(analyticsCache.publish).bind(analyticsCache);

const logVerbose = () => process.env.LOG_VERBOSE === '1' || process.env.LOG_VERBOSE === 'true';

const CHANNEL_BASELINE_INVALIDATED = 'analytics:baseline:invalidated';
const analyticsSubscriber = Redis.createClient({ host, port });
analyticsSubscriber.on('error', (err) => console.error('[Analytics Subscriber] Redis error:', err));
analyticsSubscriber.subscribe(CHANNEL_BASELINE_INVALIDATED);
analyticsSubscriber.on('message', (ch, pid) => {
  if (ch === CHANNEL_BASELINE_INVALIDATED && pid) {
    delete broadcastBaselineCache[pid];
    delete broadcastBaselineCache[+pid];
  }
});

/**
 * Update analytics using Redis counters (fast, no DB connection)
 * This replaces the slow DB transaction with fast Redis increments
 */
const updateAnalyticsByPollIdRedis = async (voteInfo) => {
  const { pollId, source, optionId, rankingData = null } = voteInfo;
  const startTime = Date.now();

  if (logVerbose()) console.log(`[Analytics Redis] Starting increment for pollId: ${pollId}, source: ${source}, optionId: ${optionId}`);

  try {
    if (rankingData !== null && rankingData.length > 0) {
      // For ranking polls, increment multiple option counters with points
      for (const option of rankingData) {
        const optionKey = `id${option.optionId}`;
        const points = option.points || 1;
        // Increment source-specific counter (e.g., WEB) by points
        // Note: Overall is calculated as sum of all sources during sync, not stored separately
        await incrbyAsync(`analytics:${pollId}:${source}:${optionKey}`, points);
      }
      if (logVerbose()) console.log(`[Analytics Redis] Incrementing ranking poll with ${rankingData.length} options`);
    } else {
      // For regular polls, single option increment
      const optionKey = `id${optionId}`;
      // Increment source-specific counter (e.g., SMS, WEB)
      // Note: Overall is calculated as sum of all sources during sync, not stored separately
      await incrAsync(`analytics:${pollId}:${source}:${optionKey}`);
      if (logVerbose()) console.log(`[Analytics Redis] Incrementing regular poll - key: analytics:${pollId}:${source}:id${optionId}`);
    }

    // Mark this poll as needing sync to DB
    await saddAsync('analytics:polls:needs_sync', pollId.toString());
    if (logVerbose()) console.log(`[Analytics Redis] Marked poll ${pollId} for sync`);

    const duration = Date.now() - startTime;
    if (logVerbose() && duration > 10) {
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
 * Uses Redlock to ensure only one instance runs sync at a time
 */
const syncAnalyticsToDB = async () => {
  const startTime = Date.now();
  let pollsSynced = 0;
  let errors = 0;
  let lock = null;

  try {
    // Acquire distributed lock to prevent concurrent syncs across instances
    lock = await redlock.lock('analytics:sync:lock', 120000);
    if (logVerbose()) console.log('[Analytics Sync] Acquired distributed lock');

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
          console.error('syncAnalyticsToDB: Error stack:', err.stack);
          errors++;
        }
      }));
    }

    // Clear the sync set after processing
    if (pollsSynced > 0) {
      await delAsync('analytics:polls:needs_sync');
    }

    const duration = Date.now() - startTime;
    if (logVerbose() && (pollsSynced > 0 || errors > 0)) {
      console.log(`[Analytics Sync] Synced ${pollsSynced} polls, ${errors} errors, ${duration}ms`);
    }

  } catch (err) {
    // If it's a lock error, another instance is already syncing - that's OK
    if (err.name === 'LockError' || (err.message && err.message.includes('lock'))) {
      if (logVerbose()) console.log('[Analytics Sync] Lock already held by another instance, skipping this run');
      return;
    }
    console.error('syncAnalyticsToDB: ERROR:', err);
    console.error('syncAnalyticsToDB: Error stack:', err.stack);
  } finally {
    // Always release the lock if we acquired it
    if (lock) {
      try {
        await lock.unlock();
        if (logVerbose()) console.log('[Analytics Sync] Released distributed lock');
      } catch (unlockErr) {
        console.error('[Analytics Sync] Error releasing lock:', unlockErr);
      }
    }
  }
};

/**
 * Sync analytics for a single poll from Redis to DB
 * Uses atomic SQL UPDATE to merge Redis counters with DB values
 * Clears Redis counters only after successful DB commit to prevent double-counting
 */
const syncSinglePollAnalytics = async (pollId) => {
  try {
    // Get all Redis keys for this poll
    const pattern = `analytics:${pollId}:*`;
    const keys = await keysAsync(pattern);

    if (!keys || keys.length === 0) {
      return; // No counters for this poll
    }

    // Filter out any keys that have value 0 (shouldn't happen, but safety check)
    const keysWithValues = await Promise.all(keys.map(async (key) => {
      const value = await getAsync(key);
      const numValue = parseInt(value || '0', 10);
      if (logVerbose() && numValue > 0) {
        console.log(`[Analytics Sync] Read Redis key ${key} = ${numValue}`);
      }
      return { key, value: numValue };
    }));

    // Only process keys with values > 0
    const validKeys = keysWithValues.filter((kv) => kv.value > 0);

    if (validKeys.length === 0) {
      return; // All counters are 0, nothing to sync
    }

    const keysToProcess = validKeys.map((kv) => kv.key);

    // Use the pre-filtered key-value pairs
    const keyValuePairs = validKeys;

    // Aggregate counters by source and option
    // Note: Overall is calculated as sum of all sources, not stored separately in Redis
    const sourceCounters = {
      FB: {},
      TW: {},
      SMS: {},
      CMS: {},
      WEB: {},
    };

    for (const { key, value } of keyValuePairs) {
      // Parse: analytics:{pollId}:{source}:{optionKey}
      const parts = key.split(':');
      if (parts.length === 4) {
        const source = parts[2]; // FB, TW, SMS, CMS, WEB (no Overall in Redis)
        const optionKey = parts[3]; // id123

        if (sourceCounters[source]) {
          sourceCounters[source][optionKey] = (sourceCounters[source][optionKey] || 0) + value;
        }
      }
    }

    // Use transaction for atomic updates
    const t = await database.transaction();

    try {
      // Update each source and calculate Overall as sum of all sources
      // First, collect all increments by option to calculate Overall correctly
      const optionIncrements = {}; // optionKey -> total increment from all sources

      for (const source of ['FB', 'TW', 'SMS', 'CMS', 'WEB']) {
        for (const [optionKey, incrementValue] of Object.entries(sourceCounters[source])) {
          if (incrementValue > 0) {
            // Track total increment per option for Overall calculation
            optionIncrements[optionKey] = (optionIncrements[optionKey] || 0) + incrementValue;

            // Update source column only
            await database.query(`
              INSERT INTO analytics_option_source (pollId, \`${source}\`, createdAt, updatedAt)
              VALUES (?, JSON_SET('{}', '$.${optionKey}', ?), NOW(), NOW())
              ON DUPLICATE KEY UPDATE
                \`${source}\` = JSON_SET(COALESCE(\`${source}\`, '{}'), '$.${optionKey}',
                  COALESCE(JSON_EXTRACT(\`${source}\`, '$.${optionKey}'), 0) + ?),
                updatedAt = NOW()
            `, {
              replacements: [pollId, incrementValue, incrementValue],
              transaction: t
            });
          }
        }
      }

      // Update Overall as sum of all source increments
      for (const [optionKey, totalIncrement] of Object.entries(optionIncrements)) {
        await database.query(`
          INSERT INTO analytics_option_source (pollId, Overall, createdAt, updatedAt)
          VALUES (?, JSON_SET('{}', '$.${optionKey}', ?), NOW(), NOW())
          ON DUPLICATE KEY UPDATE
            Overall = JSON_SET(COALESCE(Overall, '{}'), '$.${optionKey}',
              COALESCE(JSON_EXTRACT(Overall, '$.${optionKey}'), 0) + ?),
            updatedAt = NOW()
        `, {
          replacements: [pollId, totalIncrement, totalIncrement],
          transaction: t
        });
      }

      // Commit transaction - only if this succeeds, we decrement Redis counters
      await t.commit();
      delete broadcastBaselineCache[pollId];
      publishAsync(CHANNEL_BASELINE_INVALIDATED, String(pollId)).catch(() => {});
      if (logVerbose()) console.log(`[Analytics Sync] Successfully synced poll ${pollId} to DB`);

      // Now decrement Redis counters by the amount we synced
      // Use Lua script to atomically decrement (prevents race conditions)
      // This ensures we only subtract what we read, preserving any votes that came in between
      try {
        const decrementScript = `
          for i = 1, #KEYS do
            local key = KEYS[i]
            local decrement = tonumber(ARGV[i])
            if decrement and decrement > 0 then
              local current = redis.call('GET', key)
              local currentNum = tonumber(current) or 0
              if currentNum >= decrement then
                redis.call('DECRBY', key, decrement)
              else
                -- If counter is less than what we're trying to decrement, set to 0
                -- This handles edge cases where counter was already decremented
                redis.call('SET', key, 0)
              end
            end
          end
          return 1
        `;
        // Prepare arguments for Lua script: keys first, then values
        const decrementValues = keyValuePairs.map((kv) => kv.value.toString());
        const scriptArgs = [...keysToProcess, ...decrementValues];

        if (logVerbose()) {
          keyValuePairs.forEach((kv) => {
            console.log(`[Analytics Sync] Will decrement ${kv.key} by ${kv.value}`);
          });
        }

        // Execute Lua script: EVAL script numkeys key1 key2 ... arg1 arg2 ...
        await evalAsync(decrementScript, keysToProcess.length, ...scriptArgs);

        // Verify decrement worked
        const verifyPairs = await Promise.all(keysToProcess.map(async (key) => {
          const value = await getAsync(key);
          return { key, value: parseInt(value || '0', 10) };
        }));
        if (logVerbose()) {
          verifyPairs.forEach((kv) => {
            if (kv.value > 0) {
              console.log(`[Analytics Sync] WARNING: Counter ${kv.key} still has value ${kv.value} after decrement`);
            }
          });
          const syncedCount = keyValuePairs.filter((kv) => kv.value > 0).length;
          const totalSynced = keyValuePairs.reduce((sum, kv) => sum + kv.value, 0);
          console.log(`[Analytics Sync] Decremented ${syncedCount} Redis counters (${totalSynced} total votes synced) for poll ${pollId}`);
        }
      } catch (decrErr) {
        if (logVerbose()) {
          console.error(`[Analytics Sync] Warning: Failed to decrement Redis counters for poll ${pollId}:`, decrErr);
        }
        // Counters will be synced again on next run (may cause slight double-counting, but better than losing data)
      }

    } catch (err) {
      // Rollback transaction on error
      await t.rollback();
      console.error(`[Analytics Sync] DB transaction failed for poll ${pollId}, rolling back`);
      // Redis counters are NOT decremented on error - they'll be retried on next sync
      throw err;
    }

  } catch (err) {
    console.error(`syncSinglePollAnalytics: Error for poll ${pollId}:`, err);
    console.error('syncSinglePollAnalytics: Error stack:', err.stack);
    // Redis counters are NOT cleared on error - they'll be retried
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

if (logVerbose()) console.log(`[Analytics] Background sync job started (every ${SYNC_INTERVAL_MS}ms)`);

// Keep old function name for compatibility, but use Redis version
const updateAnalyticsByPollId = updateAnalyticsByPollIdRedis;

const BROADCAST_MS = 150;
const broadcastQueues = {};
const broadcastBaselineCache = {};

/**
 * Get DB baseline for broadcast. Cached; invalidated when sync completes.
 */
const getDbBaseline = async (pid) => {
  if (broadcastBaselineCache[pid]) return broadcastBaselineCache[pid];
  const dbRow = await AnalyticsOptionSource.findOne({ where: { pollId: pid } });
  const counts = {};
  if (dbRow) {
    const raw = (dbRow.get && dbRow.get({ plain: true })) || dbRow;
    const overall = raw.Overall || {};
    for (const k in overall) {
      const optionId = +k.replace('id', '');
      counts[optionId] = (counts[optionId] || 0) + (overall[k] || 0);
    }
  }
  broadcastBaselineCache[pid] = counts;
  return counts;
};

/**
 * Get current totals (cached DB + Redis) for broadcast. Full snapshot so clients recover after refresh.
 */
const getCurrentTotalsForBroadcast = async (pollId) => {
  try {
    const pid = +pollId;
    const counts = { ...(await getDbBaseline(pid)) };
    const keys = await keysAsync(`analytics:${pid}:*`);
    if (keys && keys.length > 0) {
      const vals = await Promise.all(keys.map((k) => getAsync(k)));
      keys.forEach((key, i) => {
        const parts = key.split(':');
        if (parts.length === 4) {
          const optionKey = parts[3];
          const optionId = +optionKey.replace('id', '');
          const val = parseInt(vals[i] || '0', 10);
          if (val > 0) counts[optionId] = (counts[optionId] || 0) + val;
        }
      });
    }
    const total = Object.values(counts).reduce((s, v) => s + v, 0);
    const percentages = {};
    for (const oid in counts) {
      percentages[oid] = total ? Math.round((counts[oid] / total) * 100 * 100) / 100 : 0;
    }
    return { percentages, counts, total };
  } catch (err) {
    console.error('[Broadcast] getCurrentTotalsForBroadcast error pollId=%s', pollId, err.message);
    return null;
  }
};

const flushBroadcastQueue = async (pollId) => {
  const entry = broadcastQueues[pollId];
  if (!entry || Object.keys(entry.merged).length === 0) {
    if (entry) entry.timer = null;
    return;
  }
  entry.merged = {};
  entry.timer = null;
  const snapshot = await getCurrentTotalsForBroadcast(pollId);
  if (!snapshot) return;
  const logBroadcast = process.env.LOG_BROADCAST_VERIFY === '1' || process.env.LOG_BROADCAST_VERIFY === 'true';
  Clients.broadcast('poll', pollId, 'results', {
    delta: false,
    set: snapshot,
  })
    .then(() => {
      if (logBroadcast) {
        console.log('[Broadcast] flushed pollId=%s total=%d', pollId, snapshot.total);
      }
    })
    .catch((err) => {
      console.error('[Broadcast] flushBroadcastQueue ERROR pollId=%s total=%d:', pollId, snapshot.total, err.message);
    });
};

const queueBroadcast = (voteInfo, isRankingPoll = false) => {
  const { pollId, optionId, rankingData = null } = voteInfo;
  const formattedVotes = {};
  if (isRankingPoll) {
    rankingData.forEach((option) => {
      formattedVotes[option.optionId] = option.points;
    });
  } else {
    formattedVotes[optionId] = 1;
  }
  if (!broadcastQueues[pollId]) {
    broadcastQueues[pollId] = { merged: {}, timer: null };
  }
  const entry = broadcastQueues[pollId];
  for (const k in formattedVotes) {
    entry.merged[k] = (entry.merged[k] || 0) + formattedVotes[k];
  }
  if (!entry.timer) {
    entry.timer = setTimeout(() => flushBroadcastQueue(pollId), BROADCAST_MS);
  }
};

const processRankingPollVote = async (voteInfo) => {
  let { pollId, rankingData } = voteInfo;
  console.log('Processing ranking poll vote with data:', rankingData);

  // For now, we only support one question per ranking poll
  const hasQuestions = voteInfo.pollInfo &&
    voteInfo.pollInfo.questions &&
    voteInfo.pollInfo.questions.length > 0;
  const question = hasQuestions ? voteInfo.pollInfo.questions[0] : null;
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
  try {
    queueBroadcast(voteInfo, isRankingPoll);
    // Save analytics in the background - fire-and-forget to keep vote latency low
    updateAnalyticsByPollId(voteInfo).catch((err) => {
      console.error('processVotes: Background updateAnalyticsByPollId error (non-fatal):', err.message);
    });
  } catch (err) {
    console.error('processVotes: Vote tick error:', err);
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
  pollInfo,
}) => {
  // Layer 3: Last-resort safety net — fail loudly if critical fields are missing
  validateForInsert({ voterId, source, pollId, dateTime });

  const logTiming = process.env.LOG_RECEIVE_SMS_TIMING === '1' || process.env.LOG_RECEIVE_SMS_TIMING === 'true';
  try {
    const startTotal = Date.now();

    // Use the anonymity flag already loaded with the poll to avoid a redundant DB query.
    // Falls back to DB only if pollInfo is unavailable (non-SMS callers).
    let isAnonymous;
    if (pollInfo && pollInfo.anonymityEnabled !== undefined) {
      isAnonymous = pollInfo.anonymityEnabled;
    } else {
      isAnonymous = await common.isAnonymous({ pollId });
    }
    const isAnonymousMs = Date.now() - startTotal;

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

    const createStart = Date.now();
    let result;
    try {
      const _t1 = logTiming ? Date.now() : 0;
      result = await PollVoter.create(voteData);
      if (logTiming) {
        console.log('[receiveSMS-timing] insertToPollVoters', JSON.stringify({
          isAnonymousMs, PollVoterCreateMs: Date.now() - _t1,
        }));
      }
    } catch (createError) {
      console.error('insertToPollVoters: ERROR in PollVoter.create:', createError);
      if (createError.sql) {
        console.error('insertToPollVoters: SQL:', createError.sql);
      }
      throw createError;
    }
    const PollVoterCreateMs = Date.now() - createStart;

    if (logTiming) console.log(`[receiveSMS-timing] insertToPollVoters ${JSON.stringify({ isAnonymousMs, PollVoterCreateMs })}`);
    return result;
  } catch (err) {
    console.error('insertToPollVoters ERROR CAUGHT:', err);
    throw err;
  }
};

const injest = async (inputData, isRankingPoll = false) => {
  const logTiming = process.env.LOG_RECEIVE_SMS_TIMING === '1' || process.env.LOG_RECEIVE_SMS_TIMING === 'true';
  try {
    console.log(`${new Date()}: Vote injest: [${JSON.stringify(inputData)}]`);

    // Layer 2: Normalize & validate the payload regardless of which entry point produced it.
    // This guarantees dateTime, count, etc. are always present before any downstream usage.
    const normalizedData = buildVotePayload(inputData);

    const t0 = Date.now();
    // TODO: validate this logic because it is being validated in the publishToSNS
    const canVote = await Cache.canVoteOnPoll(normalizedData);
    if (!canVote) return canVote;
    const canVoteOnPollMs = Date.now() - t0;

    const t1 = Date.now();
    await processVote(inputData, isRankingPoll);
    const processVoteMs = Date.now() - t1;

    const t2 = Date.now();
    await insertToPollVoters(inputData);
    const insertToPollVotersMs = Date.now() - t2;

    // Fire-and-forget: analytics + broadcast are non-critical.
    // The vote is already persisted in poll_voters above.
    const t3 = Date.now();
    processVotes(inputData, isRankingPoll).catch((err) => {
      console.error('injest: Background processVotes error (non-fatal):', err.message);
    });
    const processVotesMs = Date.now() - t3;

    const timings = { canVoteOnPollMs, processVoteMs, insertToPollVotersMs, processVotesMs };
    if (logTiming) console.log(`[receiveSMS-timing] VoteManager.injest ${JSON.stringify(timings)}`);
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
