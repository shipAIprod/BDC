/**
 * @param {Object|null} poll
 * @param {Object|null} question
 * @returns {string}
 */
export function getCorrectAnswerDisplay(poll, question) {
  if (!poll) return '';
  if (poll.correctAnswerText) return poll.correctAnswerText;
  if (poll.correctOptionId && question && question.options) {
    const option = question.options.find((o) => o.id === poll.correctOptionId);
    return option ? option.text : '';
  }
  return '';
}

/**
 * @param {Object|null} pollSetting
 * @returns {Object}
 */
export function buildSummaryFeedbackFields(pollSetting) {
  const settings = pollSetting || {};
  return {
    answerFeedbackEnabled: !!settings.WEBAnswerFeedbackEnabled,
    correctAnswerFeedback: settings.WEBCorrectAnswerFeedback || null,
    incorrectAnswerFeedback: settings.WEBIncorrectAnswerFeedback || null,
    answerFeedbackURL: settings.WEBAnswerFeedbackURL || null,
    answerFeedbackURLLabel: settings.WEBAnswerFeedbackURLLabel || null,
  };
}

/**
 * @param {Object} params
 * @param {boolean} params.correct
 * @param {string|null} params.correctAnswerFeedback
 * @param {string|null} params.incorrectAnswerFeedback
 * @returns {string|null}
 */
export function getSummaryFeedbackMessage({
  correct,
  correctAnswerFeedback,
  incorrectAnswerFeedback,
}) {
  return correct ? correctAnswerFeedback : incorrectAnswerFeedback;
}
