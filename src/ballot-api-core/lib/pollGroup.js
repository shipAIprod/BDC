const BallotError = require('./BallotError');
const PollGroup = require('../../models/poll_group');
const Poll = require('../../models/poll');

/**
 * @typedef {Object} PollGroup
 * @property {Array} pollIds
 * @property {Boolean} groupArticles
 * @property {Boolean} groupResults
 * @property {String} label
 * @property {String} badgeImage
 * @property {String} timingContext
 * @property {Boolean} showCongrats
 * @property {Number} userId
 * @property {Boolean} isOptInEnabled
 * @property {String} optInText
 * @property {Object} gameLogo
 */

/**
 * Get user by ID
 * @param {String} pollGroupId
 * @returns {Promise<PollGroup>}
 */
exports.getPollGroupById = async (pollGroupId) => {
  try {
    const pollGroup = await PollGroup.findByPk(pollGroupId, {
      include: [
        {
          model: Poll,
          attributes: ['pollId'],
        },
      ],
    });

    if (!pollGroup) {
      return null;
    }

    const plainPollGroup = pollGroup.get({ plain: true });
    // Extract pollIds from the related polls
    plainPollGroup.pollIds = plainPollGroup.polls.map((poll) => poll.pollId);
    // Remove the polls array since we only need the IDs
    delete plainPollGroup.polls;

    return plainPollGroup;
  } catch (e) {
    throw new BallotError({
      message: e,
      id: 'GET_POLL_GROUP_BY_ID',
      statusCode: 500,
    });
  }
};

exports.getPollGroupsByUserId = async (userId) => {
  try {
    const pollGroups = await PollGroup.findAll({
      where: {
        userId: +userId,
      },
      raw: true,
    });

    return pollGroups;
  } catch (e) {
    throw new BallotError({
      message: e,
      id: 'GET_POLL_GROUP_BY_USER_ID',
      statusCode: 500,
    });
  }
};
