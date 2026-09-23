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
