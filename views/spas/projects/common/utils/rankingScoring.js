const sortByOrder = (items, orderKey = 'order') => {
  return items.slice().sort((a, b) => (a[orderKey] || 0) - (b[orderKey] || 0));
};

const getRankingSortKey = (options) => {
  if ((options || []).some(option => option.correctRank != null)) {
    return 'correctRank';
  }
  return 'order';
};

export const getExpectedRankingOptionIds = (pollOptions) => {
  const options = pollOptions || [];
  return sortByOrder(options, getRankingSortKey(options)).map(option => +option.id);
};

export const getRankedOptionIds = (rankingOptions) => {
  return sortByOrder(rankingOptions || []).map((option) => +option.optionId);
};

/**
 * Minimum number of options a participant must rank to submit.
 * Toggle off: any number (>= 1).
 * Toggle on: clamp restrictedValidationCount between 2 and optionCount.
 * Missing count with toggle on defaults to all options.
 */
export const getMinimumRankingCount = ({
  restrictedValidationEnabled,
  restrictedValidationCount,
  optionCount,
} = {}) => {
  const total = Number(optionCount);
  const safeTotal = Number.isFinite(total) && total > 0 ? Math.floor(total) : 0;
  if (safeTotal < 1) {
    return 1;
  }
  if (!restrictedValidationEnabled) {
    return 1;
  }
  const hasCount = restrictedValidationCount != null && restrictedValidationCount !== '';
  const required = Number(restrictedValidationCount);
  const value = hasCount && Number.isInteger(required) ? required : safeTotal;
  return Math.min(Math.max(value, 2), safeTotal);
};

export const isRankingCountSatisfied = ({
  rankedCount,
  restrictedValidationEnabled,
  restrictedValidationCount,
  optionCount,
} = {}) => {
  const ranked = Number(rankedCount);
  if (!Number.isInteger(ranked) || ranked < 1) {
    return false;
  }
  const total = Number(optionCount);
  if (Number.isFinite(total) && total > 0 && ranked > total) {
    return false;
  }
  return ranked >= getMinimumRankingCount({
    restrictedValidationEnabled,
    restrictedValidationCount,
    optionCount,
  });
};

export const isRankingOrderCorrect = (pollOptions, rankingOptions) => {
  if (!Array.isArray(pollOptions) || !Array.isArray(rankingOptions) || rankingOptions.length < 1) {
    return false;
  }

  const expectedIds = getExpectedRankingOptionIds(pollOptions);
  const rankedIds = getRankedOptionIds(rankingOptions);

  if (expectedIds.length !== rankedIds.length) {
    return false;
  }

  return expectedIds.every((id, index) => id === rankedIds[index]);
};

export const getRankingCorrectAnswerText = (pollOptions) => {
  const options = pollOptions || [];
  return sortByOrder(options, getRankingSortKey(options))
    .map(option => option.text)
    .filter(Boolean)
    .join(', ');
};

export const getEarnedPoints = ({ points, elapsedSeconds, timeLimit }) => {
  const maxPoints = Number(points);
  const limit = Number(timeLimit);
  const diff = Number(elapsedSeconds);

  if (!Number.isFinite(maxPoints) || maxPoints <= 0) {
    return 0;
  }

  if (!Number.isFinite(limit) || limit <= 0 || limit === -1) {
    return maxPoints;
  }

  if (!Number.isFinite(diff) || diff < 0) {
    return 0;
  }

  if (diff >= limit) {
    return 0;
  }

  if (diff / limit <= 0.2) {
    return maxPoints;
  }

  return Math.round((((-1.25 * maxPoints) / limit) * diff + 1.25 * maxPoints) * 1000) / 1000;
};

export const resolveRankingVoteResult = ({
  pollOptions,
  rankingOptions,
  scoring,
  maxPoints,
  timeLimit,
  voteStartedAt,
  voteEndedAt = Date.now(),
}) => {
  const orderCorrect = isRankingOrderCorrect(pollOptions, rankingOptions);
  const correctAnswerText = getRankingCorrectAnswerText(pollOptions);
  let points = 0;

  if (orderCorrect && maxPoints > 0) {
    if (scoring === 'points') {
      points = maxPoints;
    } else if (scoring === 'pointsAndTiming') {
      const elapsedSeconds = voteStartedAt
        ? (voteEndedAt - voteStartedAt) / 1000
        : 0;
      points = getEarnedPoints({
        points: maxPoints,
        elapsedSeconds,
        timeLimit,
      });
    }
  }

  return {
    orderCorrect,
    points,
    correctAnswerText,
  };
};

export const isSubmitPastTimeLimit = ({
  scoring,
  timeLimit,
  voteStartedAt,
  voteEndedAt = Date.now(),
  timerEnded = false,
}) => {
  if (scoring !== 'pointsAndTiming') {
    return false;
  }

  const limit = Number(timeLimit);
  if (!Number.isFinite(limit) || limit <= 0 || limit === -1) {
    return false;
  }

  if (timerEnded) {
    return true;
  }

  if (!voteStartedAt) {
    return false;
  }

  return (voteEndedAt - voteStartedAt) / 1000 >= limit;
};
