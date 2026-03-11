import { get, isNumber } from 'lodash';
import BallotError from './BallotError';
import VoterPoint from '../../models/voter_point';
import AuthenticationUser from '../../models/authentication_user';
import { getDisplayName } from './displayName';

/**
 * Get voter points record
 * @param {String} voterId
 * @returns {Promise<VoterHistory | undefined>}
 */
export const getVoterPoints = async (voterId) => {
  try {
    const voterPoints = await VoterPoint.findOne({
      where: { voterId },
    });
    return voterPoints ? voterPoints.get({ plain: true }) : undefined;
  } catch (e) {
    throw new BallotError({
      message: e,
      id: 'GET_VOTER',
      statusCode: 500,
    });
  }
};

/**
 * @typedef {Object} VoteHistory
 * @property {String} voteId
 * @property {String} pollGroupId
 * @property {String} question
 * @property {String} correctAnswer
 * @property {String} answer
 * @property {Number} points
 * @property {Number} time
 * @property {Boolean} isCorrect
 * @property {Number} timestamp
 */

/**
 * @typedef {Object} VoterHistory
 * @property {String} voterId
 * @property {String} accountId
 * @property {VoteHistory[]} history
 * @property {Object} pollGroupsPoints
 * @property {Number} points
 * @property {String} lastUpdated
 */

/**
 * Insert voter points
 * @param {Object} params
 * @param {String} params.voterId
 * @param {String} params.accountName
 * @param {VoteHistory} voteInfo
 */
const insertVoterPoints = async ({ voterId, accountName }, voteInfo) => {
  try {
    await VoterPoint.create({
      voterId,
      points: voteInfo.points || 0,
      accountName,
      lastUpdatedAt: new Date(),
      history: [
        {
          ...voteInfo,
          timestamp: voteInfo.timestamp || Date.now(),
        },
      ],
      pollGroupsPoints: {
        [voteInfo.pollGroupId]: voteInfo.points || 0,
      },
    });
  } catch (e) {
    throw new BallotError({
      message: e,
      id: 'INSERT_VOTER_POINTS',
      statusCode: 500,
    });
  }
};

/**
 * Update voter points
 * @param {VoteHistory} voteInfo
 * @param {VoterHistory} voterHistory
 */
const updateVoterPoints = async (voteInfo, voterHistory) => {
  try {
    const transaction = await VoterPoint.sequelize.transaction();
    try {
      /** @type {VoterHistory} */
      const updatedRecord = { ...voterHistory };
      if (!updatedRecord.history) updatedRecord.history = [];
      if (!updatedRecord.pollGroupsPoints) updatedRecord.pollGroupsPoints = {};

      if (updatedRecord.pollGroupsPoints[voteInfo.pollGroupId]) {
        updatedRecord.pollGroupsPoints[voteInfo.pollGroupId] += voteInfo.points;
      } else {
        updatedRecord.pollGroupsPoints[voteInfo.pollGroupId] = voteInfo.points;
      }

      updatedRecord.points += voteInfo.points;
      updatedRecord.history.push({
        ...voteInfo,
        timestamp: voteInfo.timestamp || Date.now(),
      });
      updatedRecord.lastUpdatedAt = new Date();

      await VoterPoint.update(updatedRecord, {
        where: { voterId: voterHistory.voterId },
        transaction,
      });

      await transaction.commit();
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  } catch (e) {
    throw new BallotError({
      message: e,
      id: 'UPDATE_VOTER_POINTS',
      statusCode: 500,
    });
  }
};

/**
 * Save voter points
 * @param {Object} params
 * @param {String} params.voterId
 * @param {String} params.accountName
 * @param {VoteHistory} voteInfo
 */
export const saveVoterPoints = async ({ voterId, accountName }, voteInfo) => {
  try {
    const data = await getVoterPoints(voterId);
    if (!data) {
      await insertVoterPoints(
        {
          voterId,
          accountName,
        },
        voteInfo
      );
    } else {
      await updateVoterPoints(voteInfo, data);
    }
  } catch (e) {
    throw e;
  }
};

/**
 * @typedef {Object} VoterPoints
 * @property {String} accountName
 * @property {Number} avgReactionTimeDelta
 * @property {Number} lastUpdated
 * @property {Number} points
 * @property {Number} rankModel
 * @property {Number} reactionTimeDeltaTotal
 * @property {String} voterId
 */

/**
 * Get voters by rank
 * @param {String} accountName
 * @returns {Promise<VoterPoints[]>}
 */
export const getVotersRanked = async (accountName) => {
  try {
    const voters = await VoterPoint.findAll({
      where: { accountName },
      order: [['points', 'DESC']],
      raw: true,
    });
    return voters;
  } catch (e) {
    throw new BallotError({
      message: e,
      id: 'GET_VOTERS',
      statusCode: 500,
    });
  }
};

export const getUserVotingHistory = async (voterId, pollGroupId) => {
  try {
    const voterHistory = await getVoterPoints(voterId);
    if (!voterHistory) return null;
    const history = voterHistory.history.filter(
      (h) => h.pollGroupId === pollGroupId
    );
    return {
      ...voterHistory,
      history,
    };
  } catch (err) {
    console.error(err);
    throw new BallotError({
      message: err,
      id: 'GET_USER_VOTING_HISTORY',
      statusCode: 500,
    });
  }
};

/**
 * Get poll voters history by accountName
 * @param {String} accountName
 * @param {String} accountName
 * @param {Number} limit
 * @returns {Promise}
 */
export const getLeaderBoardByPollGroup = async (
  accountName,
  pollGroupId,
  limit = 10
) => {
  try {
    const voters = await VoterPoint.findAll({
      where: { accountName },
      raw: true,
    });

    const topVoters = voters
      .reduce((list, voter) => {
        const points = get(voter, `pollGroupsPoints.${pollGroupId}`);
        if (isNumber(points)) {
          const groupHistory = get(voter, 'history', []).filter(
            (h) => h.pollGroupId === pollGroupId
          );
          const time = groupHistory.length
            ? Math.round(
                groupHistory.reduce((sum, h) => sum + h.time, 0) / 1000
              )
            : 0;
          list.push({
            voterId: voter.voterId,
            points,
            totalAnswers: groupHistory.length,
            correctAnswers: groupHistory.filter((h) => h.isCorrect).length,
            time,
          });
        }
        return list;
      }, [])
      .sort((v1, v2) => v2.points - v1.points)
      .slice(0, limit);

    const usersInfo = await Promise.all(
      topVoters.map(({ voterId }) =>
        AuthenticationUser.findOne({ where: { userId: voterId }, raw: true })
      )
    );

    // Filter out null values from usersInfo
    const validUsersInfo = usersInfo.filter((user) => user !== null);

    topVoters.forEach((voter) => {
      const user = validUsersInfo.find(
        ({ userId }) => userId === voter.voterId
      );
      Object.assign(voter, {
        name: getDisplayName(user || {}),
      });
    });

    return topVoters;
  } catch (err) {
    console.error(err);
    throw new BallotError({ message: err });
  }
};
