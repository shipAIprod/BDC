import { v4 as uuid } from 'uuid';
import BallotError from './BallotError';
import { Op } from 'sequelize';
import Feedback from '../../models/feedback';

/**
 * @typedef {Object} Feedback
 * @property {Number} accountId
 * @property {String} accountIdType
 * @property {String} author
 * @property {String} authorEmail
 * @property {String} authorName
 * @property {String} feedbackId
 * @property {Boolean} isAnonymous
 * @property {String} message
 * @property {Number} pollId
 * @property {Number} receivedTimeStamp
 * @property {String} source
 * @property {String} state
 * @property {String} type
 * @property {Number} userId
 * @property {Number} voteCount
 * @property {Boolean} hasReply
 */

const getFeedbackQueryParams = ({ pollId, userId, properties, refDateTime, order }) => {
  let key;
  let sortField;

  key = userId ? 'userId' : 'pollId';
  if (properties.selected === 'starred') {
    sortField = properties.sortBy === 'popularity' ? 'voteCount' : 'starredTimeStamp';
  } else if (properties.sortBy === 'popularity') {
    sortField = 'voteCount';
  } else {
    sortField = 'receivedTimeStamp';
  }

  const where = {};
  where[key] = userId || pollId;

  if (properties.selected) {
    where.state = properties.selected;
  } else {
    properties.excludedStates = ['profane', 'archived'];
  }

  if (properties.excludedStates) {
    where.state = {
      [Op.notIn]: properties.excludedStates,
    };
  }

  if (properties.type) {
    where.type = properties.type;
  }

  if (properties.pollId) {
    where.pollId = properties.pollId;
  }

  if (order && order === 'oldest') {
    where.receivedTimeStamp = {
      [Op.lt]: refDateTime,
    };
  } else {
    where.receivedTimeStamp = {
      [Op.gt]: refDateTime,
    };
  }

  // Add cache break condition
  where.author = {
    [Op.ne]: new Date().getTime().toString(16),
  };

  return {
    where,
    order: [[sortField, 'DESC']],
  };
};

const getFeedback = async (params) => {
  try {
    const data = await Feedback.findAll(params);
    return data.map((item) => item.get({ plain: true }));
  } catch (e) {
    throw new BallotError({
      message: e,
      id: 'GET_FEEDBACK_DDB_QUERY',
      statusCode: 500,
    });
  }
};

/**
 * Get feedbacks
 * @param {Object} params
 * @param {Number=} params.pollId
 * @param {Number=} params.userId
 * @param {*=} params.properties
 * @param {Number=} params.refDateTime
 * @param {(String|Boolean)=} params.order
 * @param {Number=} params.limit
 * @returns {Promise<Feedback[]>}
 */
export const list = async ({ pollId, userId, properties, refDateTime, order, limit }) => {
  try {
    if (!pollId && !userId) {
      throw new Error('Missing inputs');
    }

    refDateTime = isNaN(+refDateTime) ? 0 : +refDateTime;
    properties = properties || {};
    limit = limit || 100;
    order = order || false;

    const queryParams = getFeedbackQueryParams({
      pollId,
      userId,
      properties,
      refDateTime,
      order,
    });
    console.log("🚀 ~ list ~ queryParams:", queryParams);

    const feedbacks = await Feedback.findAll({
      ...queryParams,
      limit,
    });

    const result = feedbacks.map((item) => item.get({ plain: true }));
    console.log('result in getFeedback', result);
    return result;
  } catch (e) {
    throw new BallotError({
      message: e,
      id: 'FEEDBACK_LIST',
      statusCode: 400,
    });
  }
};

export const getFeedbackById = async (feedbackId) => {
  try {
    const feedback = await Feedback.findByPk(feedbackId);
    return feedback ? feedback.get({ plain: true }) : null;
  } catch (e) {
    throw new BallotError({
      message: e,
      id: 'GET_FEEDBACK_ID',
      statusCode: 500,
    });
  }
};

export const markHasReply = async (feedbackId) => {
  try {
    await Feedback.update({ hasReply: 1 }, { where: { feedbackId } });

    const updatedFeedback = await Feedback.findByPk(feedbackId);
    return updatedFeedback ? updatedFeedback.get({ plain: true }) : null;
  } catch (e) {
    throw new BallotError({
      message: e,
      id: 'MARK_HAS_REPLY',
      statusCode: 400,
    });
  }
};

export const getRepliesForFeedback = async (feedbackId) => {
  try {
    if (!feedbackId) return [];

    const replies = await Feedback.findAll({
      where: { parentFeedbackId: feedbackId },
      order: [['receivedTimeStamp', 'ASC']],
    });

    return replies.map((reply) => reply.get({ plain: true }));
  } catch (e) {
    throw new BallotError({
      message: e,
      id: 'GET_REPLIES_FOR_FEEDBACK',
      statusCode: 500,
    });
  }
};

export const saveReply = async ({ parentFeedbackId, accountId, message }) => {
  try {
    const reply = await Feedback.create({
      feedbackId: uuid.v4(),
      parentFeedbackId,
      accountId,
      message,
      receivedTimeStamp: new Date().getTime(),
    });

    return reply.get({ plain: true });
  } catch (e) {
    throw new BallotError({
      message: e,
      id: 'SAVE_REPLY',
      statusCode: 500,
    });
  }
};

export const getVoterQuestions = async ({ voterId, limit, receivedTimeStamp = 0 }) => {
  try {
    const questions = await Feedback.findAll({
      where: {
        author: voterId,
        receivedTimeStamp: {
          [Op.gt]: receivedTimeStamp,
        },
      },
      order: [['receivedTimeStamp', 'DESC']],
      limit,
    });

    return questions.map((question) => question.get({ plain: true }));
  } catch (e) {
    throw new BallotError({
      message: e,
      id: 'GET_VOTER_QUESTIONS',
      statusCode: 500,
    });
  }
};

export const getVoterQuestionCount = async ({ voterId, userId }) => {
  try {
    const count = await Feedback.count({
      where: {
        userId,
        author: voterId,
        receivedTimeStamp: {
          [Op.gt]: 0,
        },
      },
    });
    return count || 0;
  } catch (e) {
    throw new BallotError({
      message: e,
      id: 'GET_VOTER_QUESTION_COUNT',
      statusCode: 500,
    });
  }
};

export const getVoterAnswersCount = async ({ voterId, userId, pollId }) => {
  try {
    const count = await Feedback.count({
      where: {
        userId,
        author: voterId,
        pollId: +pollId,
        receivedTimeStamp: {
          [Op.gt]: 0,
        },
      },
    });
    return count || 0;
  } catch (e) {
    throw new BallotError({
      message: e,
      id: 'GET_VOTER_ANSWERS_COUNT',
      statusCode: 500,
    });
  }
};

/**
 * Get feedbacks by pollId
 * @param {Number} pollId
 * @returns {Promise<Feedback[]>}
 */
export const getFeedbacksByPollId = async (pollId) => {
  try {
    const feedbacks = await Feedback.findAll({
      where: { pollId: +pollId },
      order: [['receivedTimeStamp', 'ASC']],
    });

    return feedbacks.map((feedback) => feedback.get({ plain: true }));
  } catch (err) {
    throw new BallotError({
      message: err,
      id: 'GET_FEEDBACKS_BY_POLL_ID',
      statusCode: 500,
    });
  }
};
