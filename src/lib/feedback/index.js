import moment from 'moment';
import { Op } from 'sequelize';
import Feedback from '../../models/feedback';
import BallotError from '../../lib/errors/BallotError';
import { getMonthsToFilter } from '../utils/dateFilters';

export const remove = async function (feedbackId) {
  try {
    const feedback = await Feedback.findByPk(feedbackId);
    if (!feedback) {
      return null;
    }
    await Feedback.destroy({ where: { parentFeedbackId: feedbackId } });
    await feedback.destroy();
    return feedback.get({ plain: true });
  } catch (e) {
    throw new BallotError({
      message: e,
      id: 'REMOVE_FEEDBACK',
      statusCode: 500,
    });
  }
};

export const getByPollId = async (pollId) => {
  try {
    const feedbacks = await Feedback.findAll({
      where: { pollId },
      order: [['receivedTimeStamp', 'ASC']],
    });
    return feedbacks.map((feedback) => feedback.get({ plain: true }));
  } catch (e) {
    throw new BallotError({ message: e, id: 'GET_FEEDBACKS', statusCode: 500 });
  }
};

export const getFeedbackByPollIdAndDate = async (pollId, startDate) => {
  try {
    const minDate = moment(startDate).valueOf();
    const feedbacks = await Feedback.findAll({
      where: {
        pollId,
        receivedTimeStamp: {
          [Op.gte]: minDate,
        },
      },
      order: [['receivedTimeStamp', 'ASC']],
    });
    return feedbacks.map((feedback) => feedback.get({ plain: true }));
  } catch (e) {
    throw new BallotError({
      message: e,
      id: 'GET_FEEDBACKS_BY_DATE',
      statusCode: 500,
    });
  }
};

export const getFeedbacksByIdsAndDate = async (pollIds = [], startTime) => {
  const list = await Promise.all(
    pollIds.map((pollId) => getFeedbackByPollIdAndDate(pollId, startTime)),
  );
  return list.flat();
};

export const getFeedbacksByIdsAndDateInBatches = async (pollIds = [], startTime) => {
  try {
    const minDate = moment(startTime);
    const monthsToFilter = getMonthsToFilter(startTime);

    const feedbacks = await Feedback.findAll({
      where: {
        pollId: {
          [Op.in]: pollIds,
        },
        receivedTimeStamp: {
          [Op.gte]: minDate,
        },
      },
      order: [['receivedTimeStamp', 'ASC']],
    });

    return feedbacks.map((feedback) => feedback.get({ plain: true }));
  } catch (err) {
    throw new BallotError({ id: 'BATCH_GET_FEEDBACKS', message: err });
  }
};

export const applyGraphData = (graphData, items, startTime = '2017-01-01') => {
  const now = moment();
  const start = moment(startTime, 'YYYY-MM-DD');
  const diff = now.diff(start, 'seconds');

  const countBySource = { CMS: 0, WEB: 0 };
  const subPeriod = (now.valueOf() - start.valueOf()) / graphData.graphData.length;
  items.forEach((item) => {
    const timeDiff = item.receivedTimeStamp - start.valueOf();
    const index = Math.floor(timeDiff / subPeriod);
    if (index < diff) {
      graphData.graphData[index]++;
    }
    if (countBySource.hasOwnProperty(item.source)) {
      graphData.sourceData[item.source]++;
    }
  });

  graphData.total += items.length;
};
