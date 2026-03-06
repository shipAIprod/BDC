/**
 * Centralized vote payload validator and normalizer.
 *
 * Every code path that produces data for VoteManager.injest / insertToPollVoters
 * MUST flow through buildVotePayload so that:
 *   1. Required fields are validated (fail-fast with a clear error).
 *   2. Optional fields receive safe defaults (no silent nulls in the DB).
 *   3. The data shape is consistent regardless of the entry point
 *      (Twilio SMS, Twilio Call, Web Vote, Customer URL, etc.).
 *
 * NOTE: This is NOT a Factory Method pattern. It is a centralized
 * validator/normalizer — a single function that every entry point
 * funnels through so the downstream pipeline always receives a
 * consistent, validated shape. Think of it as a "contract enforcer"
 * sitting at the boundary between the various controllers and the
 * vote processing pipeline.
 */

const REQUIRED_FIELDS = ['source', 'pollId'];

/**
 * Validates required fields and normalizes optional fields for a vote payload.
 *
 * @param {Object} data - Raw vote data from any entry point.
 * @returns {Object} Normalized vote payload (spread on top of the original data
 *                   so that extra properties like pollInfo, userInfo, etc. are preserved).
 * @throws {Error} If any required field is missing, null, or empty string.
 */
function buildVotePayload(data) {
  if (!data || typeof data !== 'object') {
    throw new Error('buildVotePayload: data must be a non-null object');
  }

  const missing = REQUIRED_FIELDS.filter((field) => {
    const value = data[field];
    return value === undefined || value === null || value === '';
  });

  if (missing.length > 0) {
    throw new Error(
      `buildVotePayload: missing required fields: [${missing.join(', ')}]. ` +
        `Received keys: [${Object.keys(data).join(', ')}]`,
    );
  }

  // voterId is nullable in the DB (e.g. receiveWebVoteCustomerUrl flow),
  // but missing voterId in SMS/Call/WebVote flows indicates a bug upstream.
  if (!data.voterId) {
    console.warn(
      `buildVotePayload: voterId is missing for pollId=${data.pollId}, source=${data.source}. ` +
        'This is expected for customer-URL votes but a bug for SMS/Call/Web flows.',
    );
  }

  return {
    ...data,
    dateTime: data.dateTime || new Date().toUTCString(),
    optionId: data.optionId != null ? data.optionId : null,
    feedback: data.feedback != null ? data.feedback : null,
    rankingData: data.rankingData != null ? data.rankingData : null,
    count: data.count || 1,
  };
}

/**
 * Validates only the fields that insertToPollVoters actually writes to the DB.
 * Use as a last-resort safety net right before the INSERT.
 *
 * @param {Object} data - Vote data about to be persisted.
 * @throws {Error} If any DB-critical field would be null/undefined.
 */
function validateForInsert(data) {
  // source, pollId, dateTime are non-nullable in the DB / business-critical.
  // voterId is nullable (some flows like customer-URL don't provide one).
  const dbRequired = ['source', 'pollId', 'dateTime'];
  const missing = dbRequired.filter((field) => {
    const value = data[field];
    return value === undefined || value === null || value === '';
  });

  if (missing.length > 0) {
    throw new Error(
      `validateForInsert: cannot insert poll_voter with missing fields: [${missing.join(', ')}]. ` +
        `Received: ${JSON.stringify({
          voterId: data.voterId,
          source: data.source,
          pollId: data.pollId,
          dateTime: data.dateTime,
        })}`,
    );
  }
}

export { buildVotePayload, validateForInsert };
