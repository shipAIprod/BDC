import BallotError from '../../lib/errors/BallotError';
import Feedback from '../../models/feedback';
import PollVoter from '../../models/poll_voter';
import Sequelize from 'sequelize';

const { Op } = Sequelize;

export async function lastReceivedByPollId(pollId, callback) {
  try {
    const feedbacks = await Feedback.findAll({
      where: {
        pollId,
        state: {
          [Op.ne]: 'profane',
        },
      },
      attributes: ['receivedTimeStamp'],
      order: [['receivedTimeStamp', 'DESC']],
      raw: true,
    });

    callback(null, feedbacks);
  } catch (err) {
    callback(err);
  }
}

export async function lastReceivedByUserId(userId, type, callback) {
  try {
    const feedbacks = await Feedback.findAll({
      where: {
        userId,
        type,
        state: {
          [Op.ne]: 'profane',
        },
      },
      attributes: ['receivedTimeStamp'],
      order: [['receivedTimeStamp', 'DESC']],
      raw: true,
    });

    callback(null, feedbacks);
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

      if (refDateTime) {
        if (order && order === 'oldest') {
          where.receivedTimeStamp = { [Op.lt]: refDateTime };
        } else {
          where.receivedTimeStamp = { [Op.gt]: refDateTime };
        }
      }

      const options = {
        where,
        order: [[sortField, 'DESC']],
        limit: limit !== -1 ? limit : null,
      };

      // Execute query
      const feedbackItems = await Feedback.findAll(options);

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

export function getPollVotersByUserId({ userId, properties, refDateTime, order, limit }, callback) {
  return new Promise(async (resolve, reject) => {
    try {
      if (!userId) {
        return callback ? callback(true) : reject('userId is required');
      }

      if (refDateTime && +refDateTime !== 0) {
        refDateTime = !isNaN(refDateTime) ? new Date(Number(refDateTime)) : new Date(refDateTime);
      }

      properties = properties || {};
      limit = limit || 100;
      order = order || false;

      // Build the where clause
      const where = {
        voterId: userId
      };

      // Add source filter if specified
      if (properties.source) {
        where.source = properties.source;
      }

      // Add pollId filter if specified
      if (properties.pollId) {
        where.pollId = properties.pollId;
      }

      // Add timestamp filter
      let sortField = 'dateTime';

      if (refDateTime) {
        if (order && order === 'oldest') {
          where.dateTime = { [Op.lt]: refDateTime };
        } else {
          where.dateTime = { [Op.gt]: refDateTime };
        }
      }

      const options = {
        where,
        order: [[sortField, 'DESC']],
        limit: limit !== -1 ? limit : null,
      };

      // Execute query
      const voterItems = await PollVoter.findAll(options);

      // Convert to plain objects
      const result = voterItems.map((item) => item.get({ plain: true }));

      return callback ? callback(null, result) : resolve(result);
    } catch (err) {
      console.log('Failed to get poll voters:', err);
      return callback ? callback(null, []) : resolve([]);
    }
  });
}
