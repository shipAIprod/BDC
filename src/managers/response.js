import { isNaN } from 'lodash';
import * as Sentry from '@sentry/node';
import database from '../lib/database';
import User from '../models/user';
import UserPollResponses from '../models/user_poll_responses';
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
    let [record] = await UserPollResponses.findOrCreate({
      where: { pollId: numericPollId, date: dateStr, type: normalizedType },
      defaults: {
        // Option A format: per option only, e.g. { id12: 3, id13: 5 }
        Overall: {},
        FB: {},
        TW: {},
        SMS: {},
        CMS: {},
        WEB: {},
        userId: userId ? +userId : null,
        type: normalizedType,
        totalCount: 0,
      },
      transaction: t,
      lock: t.LOCK.UPDATE,
    });

    // Ensure all buckets exist (per-option only, no total field)
    const ensureBucket = (obj) =>
      obj && typeof obj === 'object' ? obj : {};

    record.Overall = ensureBucket(record.Overall);
    record.FB = ensureBucket(record.FB);
    record.TW = ensureBucket(record.TW);
    record.SMS = ensureBucket(record.SMS);
    record.CMS = ensureBucket(record.CMS);
    record.WEB = ensureBucket(record.WEB);

    // Initialize totalCount if it doesn't exist
    if (record.totalCount == null) {
      record.totalCount = 0;
    }

    // Helper to increment option counts in JSONs (without totalCount)
    const incrementOptionCounts = (optionId) => {
      if (optionId == null) return;
      const key = `id${optionId}`;

      // Per-option counts in Overall and sourceKey
      record.Overall[key] = (record.Overall[key] || 0) + 1;
      record[sourceKey][key] = (record[sourceKey][key] || 0) + 1;
    };

    // Helper to increment counts for a specific optionId (includes totalCount)
    const incrementOption = (optionId) => {
      incrementOptionCounts(optionId);
      // Increment totalCount for each vote
      record.totalCount = (record.totalCount || 0) + 1;
    };

    // Increment counters:
    // - For Vote: per-option (Option A format)
    // - For Feedback without optionId: aggregate only (feedbackCount)
    const { optionId, rankingData = null } = inputData;

    if (
      normalizedType === 'Feedback' &&
      !optionId &&
      (!rankingData || !Array.isArray(rankingData) || rankingData.length === 0)
    ) {
      // Pure feedback (no option) - track only totals by day/source
      record.Overall.feedbackCount = (record.Overall.feedbackCount || 0) + 1;
      record[sourceKey].feedbackCount =
        (record[sourceKey].feedbackCount || 0) + 1;
      // Increment totalCount for each feedback
      record.totalCount = (record.totalCount || 0) + 1;
    } else if (rankingData && Array.isArray(rankingData) && rankingData.length > 0) {
      // For ranking polls: increment option counts for each option in ranking
      // but totalCount only once per vote (not per option)
      rankingData.forEach((opt) => {
        const optId =
          opt.optionId != null
            ? opt.optionId
            : opt.option_id != null
            ? opt.option_id
            : null;
        incrementOptionCounts(optId);
      });
      // Increment totalCount only once for the entire ranking vote
      record.totalCount = (record.totalCount || 0) + 1;
    } else {
      incrementOption(optionId);
    }

    await record.save({ transaction: t });
    await t.commit();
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

      // Update each source column
      for (const source of ['CMS', 'FB', 'SMS', 'TW', 'WEB']) {
        for (const [optionKey, incrementValue] of Object.entries(sourceCounters[source])) {
          if (incrementValue > 0) {
            // Track total increment per option for Overall calculation
            optionIncrements[optionKey] = (optionIncrements[optionKey] || 0) + incrementValue;

            // Update source column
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
