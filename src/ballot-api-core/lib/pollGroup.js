const BallotError = require('./BallotError');
const ddb = require('./ddb');
const TableName = 'poll-groups';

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
    const {
      Item: pollGroup
    } = await ddb.get({
      TableName,
      Key: {
        pollGroupId
      }
    }).promise();
    return pollGroup || null;
  } catch (e) {
    throw new BallotError({
      message: e,
      id: 'GET_POLL_GROUP_BY_ID',
      statusCode: 500
    });
  }
};

exports.getPollGroupsByUserId = async (userId) => {
  try {
    const params = {
      TableName,
      IndexName: 'user-poll-groups-index',
      KeyConditionExpression: 'userId = :userId',
      ExpressionAttributeValues: {
        ':userId': +userId
      }
    };

    const result = [];

    do {
      const { Items, LastEvaluatedKey } = await ddb.query(params).promise();

      result.push(...Items);
      params.ExclusiveStartKey = LastEvaluatedKey;

    } while(params.ExclusiveStartKey);

    return result;
  } catch (e) {
    throw new BallotError({
      message: e,
      id: 'GET_POLL_GROUP_BY_USER_ID',
      statusCode: 500
    });
  }
}
