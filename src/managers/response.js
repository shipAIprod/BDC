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

  // Retry logic for deadlock handling
  const maxRetries = 3;
  let retries = 0;

  while (retries < maxRetries) {
    const t = await database.transaction({
      isolationLevel: Sequelize.Transaction.ISOLATION_LEVELS.READ_COMMITTED,
    });

    try {
      // First, try to get or create the record using raw SQL with ON DUPLICATE KEY UPDATE
      // This avoids the race condition in findOrCreate
      const [results] = await database.query(
        `
        INSERT INTO user_poll_responses
          (pollId, userId, type, date, CMS, FB, Overall, SMS, TW, WEB, totalCount, createdAt, updatedAt)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW(), NOW())
        ON DUPLICATE KEY UPDATE
          updatedAt = NOW()
        `,
        {
          replacements: [
            numericPollId,
            userId ? +userId : null,
            normalizedType,
            dateStr,
            '{}', // CMS
            '{}', // FB
            '{}', // Overall
            '{}', // SMS
            '{}', // TW
            '{}', // WEB
            0,    // totalCount
          ],
          transaction: t,
        }
      );

      // Now fetch the record with a lock for update
      let [record] = await UserPollResponses.findAll({
        where: { pollId: numericPollId, date: dateStr, type: normalizedType },
        transaction: t,
        lock: t.LOCK.UPDATE,
      });

      if (!record || record.length === 0) {
        // If still not found (shouldn't happen), retry
        await t.rollback();
        retries++;
        if (retries < maxRetries) {
          await new Promise((resolve) => setTimeout(resolve, 50 * retries)); // Exponential backoff
          continue;
        }
        throw new Error('Failed to create/find record after retries');
      }

      record = record[0];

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
