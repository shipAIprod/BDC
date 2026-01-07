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

  // Retry logic for deadlock handling
  const maxRetries = 3;
  let retries = 0;

  while (retries < maxRetries) {
    const t = await database.transaction({
      isolationLevel: Sequelize.Transaction.ISOLATION_LEVELS.READ_COMMITTED,
    });

    try {
      await database.query(
        `
        INSERT INTO user_poll_responses
          (pollId, userId, type, date, CMS, FB, Overall, SMS, TW, WEB, totalCount, createdAt, updatedAt)
        VALUES (?, ?, ?, ?, '{}', '{}', '{}', '{}', '{}', '{}', 0, NOW(), NOW())
        ON DUPLICATE KEY UPDATE
          updatedAt = NOW()
        `,
        {
          replacements: [numericPollId, userId ? +userId : null, normalizedType, dateStr],
          transaction: t,
        }
      );

      if (
        normalizedType === 'Feedback' &&
        !optionId &&
        (!rankingData || !Array.isArray(rankingData) || rankingData.length === 0)
      ) {
        // Case 1: Pure feedback
        await database.query(
          `
          UPDATE user_poll_responses
          SET Overall = JSON_SET(
            COALESCE(Overall, '{}'),
            '$.feedbackCount',
            COALESCE(JSON_EXTRACT(Overall, '$.feedbackCount'), 0) + 1
          ),
          \`${sourceKey}\` = JSON_SET(
            COALESCE(\`${sourceKey}\`, '{}'),
            '$.feedbackCount',
            COALESCE(JSON_EXTRACT(\`${sourceKey}\`, '$.feedbackCount'), 0) + 1
          ),
          totalCount = COALESCE(totalCount, 0) + 1,
          updatedAt = NOW()
          WHERE pollId = ? AND date = ? AND type = ?
          `,
          {
            replacements: [numericPollId, dateStr, normalizedType],
            transaction: t,
          }
        );
      } else if (rankingData && Array.isArray(rankingData) && rankingData.length > 0) {
        // Case 2: Ranking poll - increment each option atomically
        const optionIds = rankingData
          .map((opt) => opt.optionId != null ? opt.optionId : opt.option_id != null ? opt.option_id : null)
          .filter((id) => id != null);

        if (optionIds.length === 0) {
          await t.rollback();
          return;
        }

        // Build chained JSON_SET for Overall (increment all options in one query)
        let overallUpdate = 'Overall';
        for (const optId of optionIds) {
          const key = `id${optId}`;
          overallUpdate = `JSON_SET(
            COALESCE(${overallUpdate}, '{}'),
            '$.${key}',
            COALESCE(JSON_EXTRACT(${overallUpdate}, '$.${key}'), 0) + 1
          )`;
        }

        // Build chained JSON_SET for sourceKey
        let sourceUpdate = sourceKey;
        for (const optId of optionIds) {
          const key = `id${optId}`;
          sourceUpdate = `JSON_SET(
            COALESCE(${sourceUpdate}, '{}'),
            '$.${key}',
            COALESCE(JSON_EXTRACT(${sourceUpdate}, '$.${key}'), 0) + 1
          )`;
        }

        await database.query(
          `
          UPDATE user_poll_responses
          SET Overall = ${overallUpdate},
          \`${sourceKey}\` = ${sourceUpdate},
          totalCount = COALESCE(totalCount, 0) + 1,
          updatedAt = NOW()
          WHERE pollId = ? AND date = ? AND type = ?
          `,
          {
            replacements: [numericPollId, dateStr, normalizedType],
            transaction: t,
          }
        );
      } else {
        // Case 3: Regular vote with single optionId
        if (optionId == null) {
          await t.rollback();
          return;
        }

        const key = `id${optionId}`;

        await database.query(
          `
          UPDATE user_poll_responses
          SET Overall = JSON_SET(
            COALESCE(Overall, '{}'),
            '$.${key}',
            COALESCE(JSON_EXTRACT(Overall, '$.${key}'), 0) + 1
          ),
          \`${sourceKey}\` = JSON_SET(
            COALESCE(\`${sourceKey}\`, '{}'),
            '$.${key}',
            COALESCE(JSON_EXTRACT(\`${sourceKey}\`, '$.${key}'), 0) + 1
          ),
          totalCount = COALESCE(totalCount, 0) + 1,
          updatedAt = NOW()
          WHERE pollId = ? AND date = ? AND type = ?
          `,
          {
            replacements: [numericPollId, dateStr, normalizedType],
            transaction: t,
          }
        );
      }

      await t.commit();
      return;
    } catch (err) {
      await t.rollback();

      // Check if it's a deadlock error
      if (err.code === 'ER_LOCK_DEADLOCK' || err.errno === 1213) {
        retries++;
        if (retries < maxRetries) {
          // Exponential backoff: 50ms, 100ms, 200ms
          await new Promise((resolve) => setTimeout(resolve, 50 * Math.pow(2, retries - 1)));
          continue; // Retry
        }
      }

      // Log error but don't throw (metrics shouldn't break the flow)
      console.error('updateDailyResponses: ERROR in transaction rollback:', err);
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
