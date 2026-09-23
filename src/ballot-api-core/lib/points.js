import OptionPoint from '../../models/option_point';
import WebPoll from '../../models/web_poll';

const sortByOrder = (items, orderKey) => {
  const key = orderKey || 'order';
  return items.slice().sort((a, b) => (a[key] || 0) - (b[key] || 0));
};

const getRankingSortKey = (options) => {
  if ((options || []).some((option) => option.correctRank != null)) {
    return 'correctRank';
  }
  return 'order';
};

export const getExpectedRankingOptionIds = (pollOptions) => {
  const options = pollOptions || [];
  return sortByOrder(options, getRankingSortKey(options)).map((option) => +option.id);
};

export const getRankedOptionIds = (rankingOptions) => {
  const options = rankingOptions || [];
  return sortByOrder(options).map((option) => +option.optionId);
};

export const isRankingOrderCorrect = (pollOptions, rankingOptions) => {
  if (!Array.isArray(pollOptions) || !Array.isArray(rankingOptions) || rankingOptions.length < 2) {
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
    .map((option) => option.text)
    .filter(Boolean)
    .join(', ');
};

// answerText is the stored vote answer built by formatRankingVoteAnswer.
export const isRankingAnswerCorrect = (pollOptions, answerText) => {
  const expected = getRankingCorrectAnswerText(pollOptions);
  return !!answerText && !!expected && answerText === expected;
};

export const formatRankingVoteAnswer = (pollOptions, rankingOptions) => {
  if (!Array.isArray(rankingOptions) || !rankingOptions.length) {
    return '';
  }

  const optionTextById = (pollOptions || []).reduce((acc, option) => {
    acc[+option.id] = option.text;
    return acc;
  }, {});

  return getRankedOptionIds(rankingOptions)
    .map((optionId) => optionTextById[optionId] || '')
    .filter(Boolean)
    .join(', ');
};

const getOptionPoints = async (optionId) => {
  try {
    const optionPoint = await OptionPoint.findOne({
      where: { optionId },
    });
    return !optionPoint || !optionPoint.points ? 0 : optionPoint.points;
  } catch (e) {
    return 0;
  }
};

const getPollPoints = async ({ pollId, answer }) => {
  try {
    const webPoll = await WebPoll.findOne({
      where: { pollId },
    });
    let points = 0;
    if (
      webPoll &&
      webPoll.correctAnswerText &&
      webPoll.correctOptionPoints &&
      webPoll.correctAnswerText.toLowerCase().trim() === answer.toLowerCase().trim()
    ) {
      points = +webPoll.correctOptionPoints;
    }
    return points;
  } catch (e) {
    return 0;
  }
};

const getRankingMaxPoints = async ({ pollId, rankingOptions, correctOrder, pollOptions }) => {
  if (!correctOrder || !rankingOptions || !rankingOptions.length) {
    return 0;
  }

  try {
    const webPoll = await WebPoll.findOne({
      where: { pollId },
    });

    if (!webPoll || !webPoll.correctOptionPoints) {
      return 0;
    }

    const options = pollOptions
      || (webPoll.questions && webPoll.questions[0] && webPoll.questions[0].options)
      || [];
    if (!isRankingOrderCorrect(options, rankingOptions)) {
      return 0;
    }

    return +webPoll.correctOptionPoints;
  } catch (e) {
    return 0;
  }
};

export const getMaxPoints = async ({
  pollId,
  optionId,
  answer,
  rankingOptions,
  correctOrder,
  isRankingPoll,
  pollOptions,
}) => {
  try {
    if (isRankingPoll) {
      return getRankingMaxPoints({
        pollId,
        rankingOptions,
        correctOrder,
        pollOptions,
      });
    }

    return isNaN(optionId)
      ? getPollPoints({
          pollId,
          answer,
        })
      : getOptionPoints(optionId);
  } catch (e) {
    return 0;
  }
};

export const getEarnedPoints = ({ points, startTimestamp, endTimestamp, timeLimit }) => {
  const diff = (endTimestamp - startTimestamp) / 1000;
  return timeLimit === -1
    ? points // if no timeLimit, full points
    : diff >= timeLimit
    ? 0 // if they took longer than the timeLimit, no points
    : diff / timeLimit <= 0.2
    ? points // if they took less than 20% of the timeLimit, full points
    : Math.round((((-1.25 * points) / timeLimit) * diff + 1.25 * points) * 1000) / 1000; // if they took more than 20% of the timeLimit, then points assigned based on a linear decending scale
};
