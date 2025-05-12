const { get, isNumber } = require('lodash');
const BallotError = require('./BallotError');
const ddb = require('./ddb');
const voterLib = require('./voter');
const TableName = 'voter-points';

/**
 * Get voter points record
 * @param {String} voterId 
 * @returns {Promise<VoterHistory | undefined>}
 */
exports.getVoterPoints = async (voterId) => {
  try {
    const {
      Item: voterPoints
    } = await ddb.get({
      TableName,
      Key: {
        voterId
      }
    }).promise();
    return voterPoints;
  } catch (e) {
    throw new BallotError({
      message: e,
      id: 'GET_VOTER',
      statusCode: 500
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
 * @property {String} voterld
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
    await ddb
      .put({
        TableName,
        Item: {
          voterId,
          points: voteInfo.points || 0,
          accountName,
          lastUpdated: new Date().toUTCString(),
          history: [{
            ...voteInfo,
            timestamp: voteInfo.timestamp || Date.now(),
          }],
          pollGroupsPoints: {
            [voteInfo.pollGroupId]: voteInfo.points || 0,
          },
        },
      })
      .promise();
  } catch (e) {
    throw new BallotError({
      message: e,
      id: 'INSERT_VOTER_POINTS',
      statusCode: 500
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
    updatedRecord.lastUpdated = new Date().toUTCString();
    await ddb
      .put({
        TableName,
        Item: updatedRecord,
      })
      .promise();
  } catch (e) {
    throw new BallotError({
      message: e,
      id: 'UPDATE_VOTER_POINTS',
      statusCode: 500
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
exports.saveVoterPoints = async ({ voterId, accountName }, voteInfo) => {
  try {
    const data = await exports.getVoterPoints(voterId);
    if (!data) {
      await insertVoterPoints({
        voterId,
        accountName
      }, voteInfo);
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
 exports.getVotersRanked = async (accountName) => {
  try {
    const params = {
      TableName,
      IndexName: 'account-name-index',
      ProjectionExpression: 'voterId, points, lastUpdated, pollGroupsPoints',
      KeyConditionExpression: 'accountName = :accountName',
      ExpressionAttributeValues: {
        ':accountName': accountName
      },
      ScanIndexForward: false
    };
    const result = [];
    do {
      const {
        Items: newVoters,
        LastEvaluatedKey
      } = await ddb.query(params).promise();
      result.push(...newVoters);
      params.ExclusiveStartKey = LastEvaluatedKey;
    } while (params.ExclusiveStartKey);
    return result;
  } catch (e) {
    throw new BallotError({
      message: e,
      id: 'GET_VOTERS',
      statusCode: 500
    });
  }
};

exports.getUserVotingHistory = async (voterId, pollGroupId) => {
  try {
    const voterHistory = await exports.getVoterPoints(voterId);
    if (!voterHistory) return null;
    const history = voterHistory.history.filter(h => h.pollGroupId === pollGroupId);
    return {
      ...voterHistory,
      history,
    };
  } catch (err) {
    console.error(err);
    throw new BallotError({ message: err });
  }
};

/**
 * Get poll voters history by accountName
 * @param {String} accountName
 * @param {String} accountName
 * @param {Number} limit
 * @returns {Promise}
 */
exports.getLeaderBoardByPollGroup = async (accountName, pollGroupId, limit = 10) => {
  try {
    const params = {
      TableName,
      IndexName: 'account-name-index',
      KeyConditionExpression: 'accountName = :accountName',
      ExpressionAttributeValues: {
        ':accountName': accountName
      },
    };

    const voters = [];
    do {
      const { Items, LastEvaluatedKey } = await ddb.query(params).promise();
      voters.push(...Items);
      params.ExclusiveStartKey = LastEvaluatedKey;
    } while (params.ExclusiveStartKey);
    
    const topVoters = voters
      .reduce((list, voter) => {
        const points = get(voter, `pollGroupsPoints.${pollGroupId}`);
        if (isNumber(points)) {
          const groupHistory = get(voter, 'history', []).filter(h => h.pollGroupId === pollGroupId);
          const time = groupHistory.length ? Math.round(groupHistory.reduce((sum, h) => sum + h.time, 0) / 1000) : 0;
          list.push({
            voterId: voter.voterId,
            points,
            totalAnswers: groupHistory.length,
            correctAnswers: groupHistory.filter(h => h.isCorrect).length,
            time,
          });
        }

        return list;
      }, [])
      .sort((v1, v2) => v2.points - v1.points)
      .slice(0, limit);


    const usersInfo = await Promise.all(
      topVoters.map(({ voterId }) => voterLib.getVoterById(voterId))
    );
    topVoters.forEach((voter) => {
      const user = usersInfo.find(({ userId }) => userId === voter.voterId);
      Object.assign(voter, {
        name: get(user, 'name', 'Anonymous')
      });
    });

    return topVoters;
  } catch (err) {
    console.error(err);
    throw new BallotError({ message: err });
  }
};