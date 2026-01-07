import { isNaN } from 'lodash';
import * as Sentry from '@sentry/node';
import database from '../lib/database';
import User from '../models/user';
import UserPollResponses from '../models/user_poll_responses';
import { Sequelize } from 'sequelize';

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

// Helper: update daily aggregated responses for this pollId + date + type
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

  // Retry logic for deadlock handling (should rarely be needed with this approach)
  const maxRetries = 3;
  let retries = 0;

  while (retries < maxRetries) {
    const t = await database.transaction({
      isolationLevel: Sequelize.Transaction.ISOLATION_LEVELS.READ_COMMITTED,
    });

    try {
      let sql = '';
      let replacements = [];

      // Build the atomic update SQL based on the type of input
      if (
        normalizedType === 'Feedback' &&
        !optionId &&
        (!rankingData || !Array.isArray(rankingData) || rankingData.length === 0)
      ) {
        // Case 1: Pure feedback (no option) - increment feedbackCount
        sql = `
          INSERT INTO user_poll_responses
            (pollId, userId, type, date, CMS, FB, Overall, SMS, TW, WEB, totalCount, createdAt, updatedAt)
          VALUES (?, ?, ?, ?, '{}', '{}', '{}', '{}', '{}', '{}', 0, NOW(), NOW())
          ON DUPLICATE KEY UPDATE
            Overall = JSON_SET(
              COALESCE(Overall, '{}'),
              '$.feedbackCount',
              COALESCE(JSON_EXTRACT(Overall, '$.feedbackCount'), 0) + 1
            ),
            ${sourceKey} = JSON_SET(
              COALESCE(${sourceKey}, '{}'),
              '$.feedbackCount',
              COALESCE(JSON_EXTRACT(${sourceKey}, '$.feedbackCount'), 0) + 1
            ),
            totalCount = COALESCE(totalCount, 0) + 1,
            updatedAt = NOW()
        `;
        replacements = [numericPollId, userId ? +userId : null, normalizedType, dateStr];
      } else if (rankingData && Array.isArray(rankingData) && rankingData.length > 0) {
        // Case 2: Ranking poll - increment each option, totalCount once
        const optionIds = rankingData
          .map((opt) => opt.optionId != null ? opt.optionId : opt.option_id != null ? opt.option_id : null)
          .filter((id) => id != null);

        if (optionIds.length === 0) {
          // No valid option IDs, skip
          await t.rollback();
          return;
        }

        // Build JSON_SET expressions for each option ID in Overall and sourceKey
        const overallUpdates = optionIds
          .map((optId) => {
            const key = `id${optId}`;
            return `JSON_SET(
              COALESCE(Overall, '{}'),
              '$.${key}',
              COALESCE(JSON_EXTRACT(Overall, '$.${key}'), 0) + 1
            )`;
          })
          .join(',\n              ');

        const sourceUpdates = optionIds
          .map((optId) => {
            const key = `id${optId}`;
            return `JSON_SET(
              COALESCE(${sourceKey}, '{}'),
              '$.${key}',
              COALESCE(JSON_EXTRACT(${sourceKey}, '$.${key}'), 0) + 1
            )`;
          })
          .join(',\n              ');

        // Apply all updates sequentially (MySQL JSON_SET can chain)
        let overallFinal = 'Overall';
        for (const optId of optionIds) {
          const key = `id${optId}`;
          overallFinal = `JSON_SET(
            COALESCE(${overallFinal}, '{}'),
            '$.${key}',
            COALESCE(JSON_EXTRACT(${overallFinal}, '$.${key}'), 0) + 1
          )`;
        }

        let sourceFinal = sourceKey;
        for (const optId of optionIds) {
          const key = `id${optId}`;
          sourceFinal = `JSON_SET(
            COALESCE(${sourceFinal}, '{}'),
            '$.${key}',
            COALESCE(JSON_EXTRACT(${sourceFinal}, '$.${key}'), 0) + 1
          )`;
        }

        sql = `
          INSERT INTO user_poll_responses
            (pollId, userId, type, date, CMS, FB, Overall, SMS, TW, WEB, totalCount, createdAt, updatedAt)
          VALUES (?, ?, ?, ?, '{}', '{}', '{}', '{}', '{}', '{}', 0, NOW(), NOW())
          ON DUPLICATE KEY UPDATE
            Overall = ${overallFinal},
            ${sourceKey} = ${sourceFinal},
            totalCount = COALESCE(totalCount, 0) + 1,
            updatedAt = NOW()
        `;
        replacements = [numericPollId, userId ? +userId : null, normalizedType, dateStr];
      } else {
        // Case 3: Regular vote with single optionId
        if (optionId == null) {
          // No option ID, skip
          await t.rollback();
          return;
        }

        const key = `id${optionId}`;
        sql = `
          INSERT INTO user_poll_responses
            (pollId, userId, type, date, CMS, FB, Overall, SMS, TW, WEB, totalCount, createdAt, updatedAt)
          VALUES (?, ?, ?, ?, '{}', '{}', '{}', '{}', '{}', '{}', 0, NOW(), NOW())
          ON DUPLICATE KEY UPDATE
            Overall = JSON_SET(
              COALESCE(Overall, '{}'),
              '$.${key}',
              COALESCE(JSON_EXTRACT(Overall, '$.${key}'), 0) + 1
            ),
            ${sourceKey} = JSON_SET(
              COALESCE(${sourceKey}, '{}'),
              '$.${key}',
              COALESCE(JSON_EXTRACT(${sourceKey}, '$.${key}'), 0) + 1
            ),
            totalCount = COALESCE(totalCount, 0) + 1,
            updatedAt = NOW()
        `;
        replacements = [numericPollId, userId ? +userId : null, normalizedType, dateStr];
      }

      // Execute the atomic update
      await database.query(sql, {
        replacements,
        transaction: t,
      });

      await t.commit();
      return; // Success - exit function
    } catch (err) {
      await t.rollback();

      // Check if it's a deadlock error (should be extremely rare with this approach)
      if (err.code === 'ER_LOCK_DEADLOCK' || err.errno === 1213) {
        retries++;
        if (retries < maxRetries) {
          // Exponential backoff: 50ms, 100ms, 200ms
          await new Promise((resolve) => setTimeout(resolve, 50 * Math.pow(2, retries - 1)));
          continue; // Retry
        }
      }

      // Log error but don't throw (metrics shouldn't break the flow)
      console.error('updateDailyResponses: ERROR:', err);
      if (err.sql) {
        console.error('updateDailyResponses: SQL:', err.sql);
      }
      if (err.stack) {
        console.error('updateDailyResponses: Error stack:', err.stack);
      }
      return; // Exit on non-deadlock errors or after max retries
    }
  }
};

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
