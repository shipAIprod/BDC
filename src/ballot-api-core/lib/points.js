const BallotError = require('./BallotError');
const OptionPoint = require('../../models/option_point');
const WebPoll = require('../../models/web_poll');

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
      webPoll.correctAnswerText.toLowerCase().trim() ===
        answer.toLowerCase().trim()
    ) {
      points = +webPoll.correctOptionPoints;
    }
    return points;
  } catch (e) {
    return 0;
  }
};

exports.getMaxPoints = async ({ pollId, optionId, answer }) => {
  try {
    return (await isNaN(optionId))
      ? getPollPoints({
          pollId,
          answer,
        })
      : getOptionPoints(optionId);
  } catch (e) {
    return 0;
  }
};

exports.getEarnedPoints = ({
  points,
  startTimestamp,
  endTimestamp,
  timeLimit,
}) => {
  const diff = (endTimestamp - startTimestamp) / 1000;
  return timeLimit === -1
    ? points // if no timeLimit, full points
    : diff >= timeLimit
    ? 0 // if they took longer than the timeLimit, no points
    : diff / timeLimit <= 0.2
    ? points // if they took less than 20% of the timeLimit, full points
    : Math.round(
        (((-1.25 * points) / timeLimit) * diff + 1.25 * points) * 1000
      ) / 1000; // if they took more than 20% of the timeLimit, then points assigned based on a linear decending scale
};
