import BallotError from '../../lib/errors/BallotError';
import Feedback from '../../models/feedback';
import Sequelize from 'sequelize';

const { Op } = Sequelize;

// TODO: check this functiona because of the order and sortby usage
export async function lastReceivedByPollId(pollId, callback) {
  try {
    const feedback = await Feedback.findOne({
      where: {
        pollId,
        state: {
          [Op.ne]: 'profane',
        },
      },
      attributes: ['receivedTimeStamp'],
      order: [['receivedTimeStamp', 'DESC']],
      limit: 1,
    });

    callback(null, feedback ? [{ receivedTimeStamp: feedback.receivedTimeStamp }] : []);
  } catch (err) {
    callback(err);
  }
}

export async function lastReceivedByUserId(userId, type, callback) {
  try {
    const feedback = await Feedback.findOne({
      where: {
        userId,
        type,
        state: {
          [Op.ne]: 'profane',
        },
      },
      attributes: ['receivedTimeStamp'],
      order: [['receivedTimeStamp', 'DESC']],
      limit: 1,
    });

    callback(null, feedback ? [{ receivedTimeStamp: feedback.receivedTimeStamp }] : []);
  } catch (err) {
    callback(err);
  }
}

export function list({ pollId, userId, properties, refDateTime, order, limit }, callback) {
  return new Promise(async (resolve, reject) => {
    try {
      if (!pollId && !userId) {
        return callback ? callback(true) : reject('Wrong params');
      }

      // Parse refDateTime as a date string
      if (refDateTime && +refDateTime !== 0) {
        refDateTime = !isNaN(refDateTime) ? new Date(Number(refDateTime)) : new Date(refDateTime);
      }
      properties = properties || {};
      limit = limit || 100;
      order = order || false;

      // Build the where clause
      const where = {};

      // Add key filter (pollId or userId)
      if (userId) {
        where.userId = userId;
      } else {
        where.pollId = pollId;
      }

      // Handle state filters
      if (properties.selected) {
        where.state = properties.selected;
      } else {
        // Handle excluded states
        const excludedStates = ['archived', 'profane'];
        const statesToExclude = [];

        for (const state of excludedStates) {
          if (!(properties.includedStates || []).includes(state)) {
            statesToExclude.push(state);
          }
        }

        if (properties.excludedStates) {
          statesToExclude.push(...properties.excludedStates);
        }

        if (statesToExclude.length > 0) {
          where.state = {
            [Op.notIn]: statesToExclude,
          };
        }
      }

      // Add type filter if specified
      if (properties.type) {
        where.type = properties.type;
      }

      // Add additional pollId filter if specified in properties (only used when querying by userId)
      if (properties.pollId) {
        where.pollId = properties.pollId;
      }

      // Add timestamp filter
      let sortField;
      if (properties.selected === 'starred') {
        sortField = properties.sortBy === 'popularity' ? 'voteCount' : 'starredTimeStamp';
      } else if (properties.sortBy === 'popularity') {
        sortField = 'voteCount';
      } else {
        sortField = 'receivedTimeStamp';
      }

      if (order && order === 'oldest') {
        where[sortField] = { [Op.lt]: refDateTime };
      } else {
        where[sortField] = { [Op.gt]: refDateTime };
      }

      console.log('🚀 ~ list ~ where:', where);
      console.log('🚀 ~ list ~ sortField:', sortField);

      // Execute query
      const feedbackItems = await Feedback.findAll({
        where,
        // order: [[sortField, 'DESC']],
        limit: limit !== -1 ? limit : null,
      });

      // Convert to plain objects to match DynamoDB format
      const result = feedbackItems.map((item) => item.get({ plain: true }));

      return callback ? callback(null, result) : resolve(result);
    } catch (err) {
      console.log('Failed to get feedback:', err);
      return callback ? callback(null, []) : resolve([]);
    }
  });
}

export const getFeedbackReply = async (feedbackId) => {
  try {
    const reply = await Feedback.findOne({
      where: {
        parentFeedbackId: feedbackId,
      },
      order: [['receivedTimeStamp', 'ASC']],
    });

    return reply ? reply.get({ plain: true }) : null;
  } catch (err) {
    throw new BallotError({
      message: err,
      statusCode: 500,
      id: 'GET_FEEDBACK_REPLY',
    });
  }
};
