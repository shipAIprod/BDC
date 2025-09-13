import BallotError from '../../lib/errors/BallotError';
import Feedback from '../../models/feedback';
import PollVoter from '../../models/poll_voter';
import Poll from '../../models/poll';
import PollOption from '../../models/poll_option';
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

      // First, get all polls for this user with limit
      const userPolls = await Poll.findAll({
        where: { userId: userId },
        attributes: ['id'],
        order: [['createdAt', 'DESC']],
        limit: 50, // Limit to recent polls to avoid timeout
        raw: true
      });

      if (!userPolls || userPolls.length === 0) {
        return callback ? callback(null, []) : resolve([]);
      }

      // Extract poll IDs
      const pollIds = userPolls.map(poll => poll.id);

      // Build the where clause for poll_voters
      const where = {
        pollId: {
          [Op.in]: pollIds
        }
      };

      // Add source filter if specified
      if (properties.source) {
        where.source = properties.source;
      }

      // Add specific pollId filter if specified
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

      // Execute query with poll options - optimized for production
      const voterItems = await PollVoter.findAll({
        where,
        order: [[sortField, 'DESC']],
        limit: Math.min(limit !== -1 ? limit : 100, 200), // Cap at 200 for performance
        attributes: ['voteId', 'voterId', 'pollId', 'optionId', 'optionText', 'source', 'isAnonymous', 'dateTime'],
        include: [{
          model: PollOption,
          attributes: ['optionText'],
          required: false,
          where: {
            id: Sequelize.col('poll_voter.optionId')
          }
        }]
      });

      // Convert to plain objects and add optionText
      const result = voterItems.map((item) => {
        const plainItem = item.get({ plain: true });
        // Add optionText from the included poll option
        if (plainItem.pollOption) {
          plainItem.optionText = plainItem.pollOption.optionText;
        }
        return plainItem;
      });

      console.log('Poll voters found:', result.length);
      console.log('Sample voter data:', result[0]);

      return callback ? callback(null, result) : resolve(result);
    } catch (err) {
      console.log('Failed to get poll voters:', err);
      return callback ? callback(null, []) : resolve([]);
    }
  });
}

export function getUnifiedCommentsAndVotes({ userId, properties, refDateTime, order, limit }, callback) {
  return new Promise(async (resolve, reject) => {
    try {
      if (!userId) {
        return callback ? callback(true) : reject('userId is required');
      }

      // Get both feedback and poll voters with reduced limits for performance
      const reducedLimit = Math.min(limit || 100, 50); // Reduce limit for performance
      
      // Add timeout to prevent gateway timeout
      const timeoutPromise = new Promise((_, timeoutReject) => {
        setTimeout(() => timeoutReject(new Error('Query timeout')), 25000); // 25 second timeout
      });

      const dataPromise = Promise.all([
        new Promise((resolve, reject) => {
          list({ userId, properties, refDateTime, order, limit: reducedLimit }, (err, data) => {
            if (err) reject(err);
            else resolve(data || []);
          });
        }),
        new Promise((resolve, reject) => {
          getPollVotersByUserId({ userId, properties, refDateTime, order, limit: reducedLimit }, (err, data) => {
            if (err) reject(err);
            else resolve(data || []);
          });
        })
      ]);

      const [feedbackData, voterData] = await Promise.race([dataPromise, timeoutPromise]);

      // Transform feedback data to unified format
      const unifiedFeedback = feedbackData.map(feedback => ({
        type: 'feedback',
        source: feedback.source,
        from: feedback.author,
        text: feedback.message,
        commentId: feedback.feedbackId,
        creationDate: new Date(feedback.receivedTimeStamp),
        originalData: feedback
      }));

      // Transform voter data to unified format
      const unifiedVoters = voterData.map(voter => ({
        type: 'vote',
        source: voter.source,
        from: voter.voterId,
        text: voter.poll_option.optionText, // Use the optionText we fetched
        commentId: voter.voteId,
        creationDate: new Date(voter.dateTime),
        originalData: voter
      }));

      console.log('Feedback count:', unifiedFeedback.length);
      console.log('Voters count:', unifiedVoters.length);

      // Combine and sort by creation date descending
      const unifiedData = [...unifiedFeedback, ...unifiedVoters]
        .sort((a, b) => b.creationDate - a.creationDate);

      console.log('Total unified data:', unifiedData.length);

      return callback ? callback(null, unifiedData) : resolve(unifiedData);
    } catch (err) {
      console.log('Failed to get unified comments and votes:', err);
      return callback ? callback(null, []) : resolve([]);
    }
  });
}
