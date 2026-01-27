import { isNaN } from 'lodash';
import * as Sentry from '@sentry/node';
import database from '../lib/database';
import User from '../models/user';
import UserPollResponses from '../models/user_poll_responses';
import Poll from '../models/poll';
import { Sequelize } from 'sequelize';
import Cache from '../helpers/cache';
import { promisify } from 'util';
import Redlock from 'redlock';

// Get Redis client (same as analytics)
const analyticsCache = Cache.cache;

// Initialize Redlock for distributed locking
const redlock = new Redlock([analyticsCache], {
  driftFactor: 0.01,
  retryCount: 0,
  retryDelay: 200,
  retryJitter: 200,
});

redlock.on('clientError', (err) => {
  console.error('[Daily Responses Redlock] Client error:', err);
});

// Promisify Redis methods
const incrAsync = promisify(analyticsCache.incr).bind(analyticsCache);
const incrbyAsync = promisify(analyticsCache.incrby).bind(analyticsCache);
const saddAsync = promisify(analyticsCache.sadd).bind(analyticsCache);
const smembersAsync = promisify(analyticsCache.smembers).bind(analyticsCache);
const getAsync = promisify(analyticsCache.get).bind(analyticsCache);
const keysAsync = promisify(analyticsCache.keys).bind(analyticsCache);
const delAsync = promisify(analyticsCache.del).bind(analyticsCache);
const evalAsync = promisify(analyticsCache.eval).bind(analyticsCache);


// Helper: normalize vote source to one of our known keys
const getNormalizedSource = (source) => {
  const allowedSources = ['CMS', 'FB', 'SMS', 'TW', 'WEB'];
  if (!source) return 'WEB';
  const upper = String(source).toUpperCase();
  return allowedSources.includes(upper) ? upper : 'WEB';
};

// Helper: map message.type to our stored type value
const getNormalizedType = (type) => {
  // Persist exactly "Vote" or "Feedback" so we can distinguish them clearly
  if (!type) return 'Unknown';
  const t = String(type).toLowerCase();
  if (t === 'vote') return 'Vote';
  if (t === 'feedback') return 'Feedback';
  return type;
};

/**
 * Update daily aggregated responses using Redis counters (fast, no DB locks)
 */
const updateDailyResponses = async (inputData) => {
  // We only care about Vote and Feedback events for daily usage
  if (!['Vote', 'Feedback'].includes(inputData.type)) return;

  const pollId =
    (inputData.pollInfo && inputData.pollInfo.pollId) ||
    (inputData.pollId != null ? inputData.pollId : null);
  const numericPollId = +pollId;
  if (isNaN(numericPollId)) return;

  const sourceKey = getNormalizedSource(inputData.source);
  const normalizedType = getNormalizedType(inputData.type);
  const userId =
    (inputData.userInfo && inputData.userInfo.userId) ||
    inputData.userId ||
    null;

  // Use today's date in UTC as the bucket (YYYY-MM-DD)
  const today = new Date();
  const dateStr = today.toISOString().slice(0, 10);

  const { optionId, rankingData = null } = inputData;
  const startTime = Date.now();

  try {
    // Redis key format: daily_responses:{pollId}:{userId}:{type}:{date}:{source}:{optionKey}
    const baseKey = `daily_responses:${numericPollId}:${userId || 'null'}:${normalizedType}:${dateStr}:${sourceKey}`;

    if (rankingData && Array.isArray(rankingData) && rankingData.length > 0) {
      // Case 1: Ranking poll - increment each option with points
      for (const option of rankingData) {
        const optId = option.optionId || option.option_id;
        if (optId) {
          const optionKey = `id${optId}`;
          const points = option.points || 1;
          await incrbyAsync(`${baseKey}:${optionKey}`, points);
        }
      }
      console.log(`[Daily Responses Redis] Incrementing ranking poll with ${rankingData.length} options`);
    } else if (optionId) {
      // Case 2: Regular vote with single optionId
      const optionKey = `id${optionId}`;
      await incrAsync(`${baseKey}:${optionKey}`);
      console.log(`[Daily Responses Redis] Incrementing regular poll - key: ${baseKey}:${optionKey}`);
    } else if (normalizedType === 'Feedback') {
      // Case 3: Pure feedback (no optionId)
      await incrAsync(`${baseKey}:feedbackCount`);
      console.log(`[Daily Responses Redis] Incrementing feedback - key: ${baseKey}:feedbackCount`);
    }

    // Mark this poll as needing sync to DB (reuse existing analytics sync set)
    await saddAsync('analytics:polls:needs_sync', numericPollId.toString());
    console.log(`[Daily Responses Redis] Marked poll ${numericPollId} for sync`);

    const duration = Date.now() - startTime;
    if (duration > 10) {
      console.log(`[Daily Responses Redis] Slow increment: ${duration}ms for poll ${numericPollId}`);
    }
  } catch (err) {
    console.error('updateDailyResponses: Redis ERROR (non-fatal):', err);
    console.error('updateDailyResponses: Redis may not be connected');
    // Don't throw - Redis errors shouldn't block vote processing
    // Daily responses will be synced on next background job run
  }
};

/**
 * Background job: Sync daily responses from Redis to database
 * Runs every 5 seconds, batches all updates efficiently
 * Uses Redlock to ensure only one instance runs sync at a time
 */
const syncDailyResponsesToDB = async () => {
  const startTime = Date.now();
  let rowsSynced = 0;
  let errors = 0;
  let lock = null;

  try {
    // Acquire distributed lock to prevent concurrent syncs across instances
    lock = await redlock.lock('daily_responses:sync:lock', 30000);
    console.log('[Daily Responses Sync] Acquired distributed lock');

    // Get all unique (pollId, userId, type, date) combinations that need syncing
    // Pattern: daily_responses:{pollId}:{userId}:{type}:{date}:{source}:{optionKey}
    const pattern = 'daily_responses:*';
    const allKeys = await keysAsync(pattern);

    if (!allKeys || allKeys.length === 0) {
      return; // Nothing to sync
    }

    // Group keys by (pollId, userId, type, date) to batch updates
    const groupedKeys = new Map(); // Key: "pollId:userId:type:date", Value: array of Redis keys

    for (const key of allKeys) {
      // Parse: daily_responses:{pollId}:{userId}:{type}:{date}:{source}:{optionKey}
      const parts = key.split(':');
      if (parts.length >= 6) {
        const pollId = parts[1];
        const userId = parts[2];
        const type = parts[3];
        const date = parts[4];
        const groupKey = `${pollId}:${userId}:${type}:${date}`;

        if (!groupedKeys.has(groupKey)) {
          groupedKeys.set(groupKey, []);
        }
        groupedKeys.get(groupKey).push(key);
      }
    }

    // Process each group in batches
    const BATCH_SIZE = 10;
    const groups = Array.from(groupedKeys.entries());

    for (let i = 0; i < groups.length; i += BATCH_SIZE) {
      const batch = groups.slice(i, i + BATCH_SIZE);

      await Promise.all(batch.map(async ([groupKey, keys]) => {
        try {
          await syncSingleDailyResponseGroup(groupKey, keys);
          rowsSynced++;
        } catch (err) {
          console.error(`syncDailyResponsesToDB: Error syncing group ${groupKey}:`, err);
          console.error('syncDailyResponsesToDB: Error stack:', err.stack);
          errors++;
        }
      }));
    }

    const duration = Date.now() - startTime;
    if (rowsSynced > 0 || errors > 0) {
      console.log(`[Daily Responses Sync] Synced ${rowsSynced} groups, ${errors} errors, ${duration}ms`);
    }

  } catch (err) {
    // If it's a lock error, another instance is already syncing - that's OK
    if (err.name === 'LockError' || (err.message && err.message.includes('lock'))) {
      console.log('[Daily Responses Sync] Lock already held by another instance, skipping this run');
      return;
    }
    console.error('syncDailyResponsesToDB: ERROR:', err);
    console.error('syncDailyResponsesToDB: Error stack:', err.stack);
  } finally {
    // Always release the lock if we acquired it
    if (lock) {
      try {
        await lock.unlock();
        console.log('[Daily Responses Sync] Released distributed lock');
      } catch (unlockErr) {
        console.error('[Daily Responses Sync] Error releasing lock:', unlockErr);
      }
    }
  }
};

/**
 * Sync a single (pollId, userId, type, date) group from Redis to DB
 */
const syncSingleDailyResponseGroup = async (groupKey, redisKeys) => {
  const [pollId, userId, type, date] = groupKey.split(':');
  const numericPollId = +pollId;
  const numericUserId = userId === 'null' ? null : +userId;

  try {
    // Get all values for this group
    const keyValuePairs = await Promise.all(redisKeys.map(async (key) => {
      const value = await getAsync(key);
      const numValue = parseInt(value || '0', 10);
      return { key, value: numValue };
    }));

    // Only process keys with values > 0
    const validPairs = keyValuePairs.filter((kv) => kv.value > 0);
    if (validPairs.length === 0) {
      return; // Nothing to sync
    }

    // Parse keys to extract source and optionKey
    // Format: daily_responses:{pollId}:{userId}:{type}:{date}:{source}:{optionKey}
    const sourceCounters = {
      CMS: {},
      FB: {},
      SMS: {},
      TW: {},
      WEB: {},
    };

    for (const { key, value } of validPairs) {
      const parts = key.split(':');
      if (parts.length >= 7) {
        const source = parts[5]; // CMS, FB, SMS, TW, WEB
        const optionKey = parts[6]; // id123 or feedbackCount

        if (sourceCounters[source]) {
          sourceCounters[source][optionKey] = (sourceCounters[source][optionKey] || 0) + value;
        }
      }
    }

    // Use transaction for atomic updates
    const t = await database.transaction({
      isolationLevel: Sequelize.Transaction.ISOLATION_LEVELS.READ_COMMITTED,
    });

    try {
      // Insert or get existing row
      await database.query(
        `
        INSERT INTO user_poll_responses
          (pollId, userId, type, date, CMS, FB, Overall, SMS, TW, WEB, totalCount, createdAt, updatedAt)
        VALUES (?, ?, ?, ?, '{}', '{}', '{}', '{}', '{}', '{}', 0, NOW(), NOW())
        ON DUPLICATE KEY UPDATE
          updatedAt = NOW()
        `,
        {
          replacements: [numericPollId, numericUserId, type, date],
          transaction: t,
        }
      );

      // Calculate Overall as sum of all sources
      const optionIncrements = {}; // optionKey -> total increment from all sources

      // Check if this is a ranking poll by querying the database
      let isRankingPoll = false;
      try {
        const poll = await Poll.findByPk(numericPollId, {
          attributes: ['type'],
          transaction: t,
        });
        isRankingPoll = poll && poll.type === 'ranking';
      } catch (err) {
        console.error(`[Daily Responses Sync] Error checking poll type for pollId ${numericPollId}:`, err);
        // Fallback: detect by multiple options (less reliable but better than nothing)
        const allOptionKeys = new Set();
        for (const source of ['CMS', 'FB', 'SMS', 'TW', 'WEB']) {
          for (const optionKey of Object.keys(sourceCounters[source])) {
            if (sourceCounters[source][optionKey] > 0) {
              allOptionKeys.add(optionKey);
            }
          }
        }
        isRankingPoll = allOptionKeys.size > 1;
      }

      // For ranking polls, we need to track that we're processing a ranking poll response
      // The key insight: in ranking polls, each response increments multiple options
      // So we should only increment totalCount once per response, not per option

      // Update each source column
      for (const source of ['CMS', 'FB', 'SMS', 'TW', 'WEB']) {
        for (const [optionKey, incrementValue] of Object.entries(sourceCounters[source])) {
          if (incrementValue > 0) {
            // Track total increment per option for Overall calculation
            optionIncrements[optionKey] = (optionIncrements[optionKey] || 0) + incrementValue;

            // For ranking polls, don't increment totalCount here (will do it at the end)
            // For regular polls, increment by the incrementValue
            if (isRankingPoll) {
              // Update source column without totalCount increment
              await database.query(
                `
                UPDATE user_poll_responses
                SET \`${source}\` = JSON_SET(
                  COALESCE(\`${source}\`, '{}'),
                  '$.${optionKey}',
                  COALESCE(JSON_EXTRACT(\`${source}\`, '$.${optionKey}'), 0) + ?
                ),
                updatedAt = NOW()
                WHERE pollId = ? AND userId = ? AND type = ? AND date = ?
                `,
                {
                  replacements: [incrementValue, numericPollId, numericUserId, type, date],
                  transaction: t,
                }
              );
            } else {
              // Regular poll: update source column and increment totalCount
              await database.query(
                `
                UPDATE user_poll_responses
                SET \`${source}\` = JSON_SET(
                  COALESCE(\`${source}\`, '{}'),
                  '$.${optionKey}',
                  COALESCE(JSON_EXTRACT(\`${source}\`, '$.${optionKey}'), 0) + ?
                ),
                totalCount = COALESCE(totalCount, 0) + ?,
                updatedAt = NOW()
                WHERE pollId = ? AND userId = ? AND type = ? AND date = ?
                `,
                {
                  replacements: [incrementValue, incrementValue, numericPollId, numericUserId, type, date],
                  transaction: t,
                }
              );
            }
          }
        }
      }

      // For ranking polls, increment totalCount only once (not per option)
      // Note: This assumes one response per sync batch. Multiple responses in the same batch
      // will still only increment totalCount by 1, which is acceptable for daily aggregation
      if (isRankingPoll && Object.keys(optionIncrements).length > 0) {
        await database.query(
          `
          UPDATE user_poll_responses
          SET totalCount = COALESCE(totalCount, 0) + 1,
          updatedAt = NOW()
          WHERE pollId = ? AND userId = ? AND type = ? AND date = ?
          `,
          {
            replacements: [numericPollId, numericUserId, type, date],
            transaction: t,
          }
        );
      }

      // Update Overall as sum of all source increments
      for (const [optionKey, totalIncrement] of Object.entries(optionIncrements)) {
        await database.query(
          `
          UPDATE user_poll_responses
          SET Overall = JSON_SET(
            COALESCE(Overall, '{}'),
            '$.${optionKey}',
            COALESCE(JSON_EXTRACT(Overall, '$.${optionKey}'), 0) + ?
          ),
          updatedAt = NOW()
          WHERE pollId = ? AND userId = ? AND type = ? AND date = ?
          `,
          {
            replacements: [totalIncrement, numericPollId, numericUserId, type, date],
            transaction: t,
          }
        );
      }

      // Commit transaction
      await t.commit();
      console.log(`[Daily Responses Sync] Successfully synced group ${groupKey} to DB`);

      // Decrement Redis counters using Lua script (atomic)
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
                redis.call('SET', key, 0)
              end
            end
          end
          return 1
        `;

        const decrementValues = validPairs.map((kv) => kv.value.toString());
        const keysToDecrement = validPairs.map((kv) => kv.key);
        const scriptArgs = [...keysToDecrement, ...decrementValues];

        await evalAsync(decrementScript, keysToDecrement.length, ...scriptArgs);

        const totalSynced = validPairs.reduce((sum, kv) => sum + kv.value, 0);
        console.log(`[Daily Responses Sync] Decremented ${validPairs.length} Redis counters (${totalSynced} total) for group ${groupKey}`);

      } catch (decrErr) {
        console.error(`[Daily Responses Sync] Warning: Failed to decrement Redis counters for group ${groupKey}:`, decrErr);
      }

    } catch (err) {
      await t.rollback();
      console.error(`[Daily Responses Sync] DB transaction failed for group ${groupKey}, rolling back`);
      throw err;
    }

  } catch (err) {
    console.error(`syncSingleDailyResponseGroup: Error for group ${groupKey}:`, err);
    console.error('syncSingleDailyResponseGroup: Error stack:', err.stack);
    throw err;
  }
};

// Start background sync job (every 5 seconds)
const SYNC_INTERVAL_MS = 5000;
let syncJobRunning = false;

setInterval(async () => {
  if (syncJobRunning) {
    return; // Skip if previous sync still running
  }

  syncJobRunning = true;
  try {
    await syncDailyResponsesToDB();
  } catch (err) {
    console.error('Daily Responses sync job error:', err);
  } finally {
    syncJobRunning = false;
  }
}, SYNC_INTERVAL_MS);

console.log(`[Daily Responses] Background sync job started (every ${SYNC_INTERVAL_MS}ms)`);


const track = async (inputData) => {
  console.log('[ResponseManager] track called with:', {
    source: inputData.source,
    userId: inputData.userInfo && inputData.userInfo.userId
  });
  if (['FB', 'TW'].includes(inputData.source) || !inputData.userInfo) return;

  const userId = +inputData.userInfo.userId;
  if (isNaN(userId)) return;



  // Updates daily aggregates by pollId + date in the user_poll_responses table
  await updateDailyResponses(inputData);
};

export default {
  injest: track,
};
