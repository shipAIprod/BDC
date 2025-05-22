const { Op } = require('sequelize');
const BallotError = require('./BallotError');
const PollVoter = require('../../models/poll_voter');

exports.getVoteEntry = async ({ voterId, pollId }) => {
  try {
    const votes = await PollVoter.findAll({
      where: {
        voterId,
        pollId,
      },
      raw: true,
    });
    return votes || [];
  } catch (e) {
    throw new BallotError({
      id: 'GET_VOTE_ENTRY',
      message: e,
      statusCode: 500,
    });
  }
};

/**
 * Get poll votes count
 * @param {Object} param
 * @param {String} param.voterId
 * @param {Number} param.pollId
 * @param {'SMS'|'WEB'=} param.source
 * @returns
 */
exports.getPollVotesCount = async ({ voterId, pollId, source = 'SMS' }) => {
  try {
    const count = await PollVoter.count({
      where: {
        voterId,
        pollId: +pollId,
        source,
      },
    });

    return count;
  } catch (e) {
    throw new BallotError({
      id: 'GET_POLL_VOTES_COUNT',
      message: e,
      statusCode: 500,
    });
  }
};
