const ddb = require('./ddb');
const BallotError = require('../lib/BallotError');

/**
 * @typedef {Object} WebPoll
 * @property {Number} pollId
 * @property {String} templateType
 * @property {Boolean} keywordsEnabled
 * @property {Number} generalLimit
 * @property {Boolean} preloaderEnabled
 * @property {String} stopTimeStamp
 * @property {String|null} correctOptionId
 * @property {Boolean} isHorizontal
 * @property {String|null} storyLinkText
 * @property {String} generalLimitPeriod
 * @property {Number} correctOptionPoints
 * @property {String} fontId
 * @property {String} stayTunedBackground
 * @property {String} storyLinkImage
 * @property {String} storyLinkURL
 * @property {Number} userId
 * @property {String} answerTextColor
 * @property {String} callToActionSelectedBackground
 * @property {String} cornerStyle
 * @property {String} fontProvider
 * @property {String} headerImageURI
 * @property {Question[]} questions
 * @property {String} stayTunedTemplate
 * @property {String} nextType
 * @property {String} questionTextColor
 * @property {Boolean} multiSelect
 * @property {String} callToActionText
 * @property {String} nextLinkButtonTitle
 * @property {Number} nextPollId
 * @property {Boolean} votingEnabled
 * @property {Boolean} isActive
 * @property {String} scheduledStart
 * @property {Boolean} showCorrectOption
 * @property {Boolean} canSkip
 * @property {Number} timeLimit
 * @property {String} answerBackgroundColor
 * @property {String} backgroundName
 * @property {String} templateName
 * @property {String} correctAnswerText
 * @property {String} resultsPageText
 * @property {String} scheduledStop
 * @property {String} onPollClosing
 * @property {Boolean} scheduled
 * @property {Boolean} resultsEnabled
 * @property {String} type
 */

/**
 * @typedef {Object} Option
 * @property {Number} id
 * @property {String} nextLinkType
 * @property {String} image
 * @property {Number} optionImageId
 * @property {String} text
 * @property {Number} nextLink
 * @property {Number} order
 */

/**
 * @typedef {Object} Question
 * @property {Number} id
 * @property {Number} order
 * @property {String} text
 * @property {Option[]} options
 */

/**
 * Get web poll by pollId
 * @param {Number} pollId
 * @returns {Promise<WebPoll>}
 */
exports.getByPollId = async (pollId) => {
  try {
    const { Item: data } = await ddb.get({
      TableName: 'web-poll',
      Key: {
        pollId: +pollId
      }
    }).promise();
    return data || null;
  } catch (e) {
    throw new BallotError({ message: e, id: 'GET_WEB_POLL_BY_ID', statusCode: 400 });
  }
};

exports.getLastActivePoll = async (userId) => {
  try {
    const { Items: [ data ] } = await ddb.query({
      TableName: 'web-poll',
      Limit: 1,
      ScanIndexForward: false,
      KeyConditionExpression: 'userId = :userId',
      FilterExpression: 'isActive = :isActive',
      IndexName: 'userId-stopTimeStamp-index',
      ExpressionAttributeValues: {
        ':userId': userId,
        ':isActive': false
      }
    }).promise();
    return data || null;
  } catch (e) {
    throw new BallotError({ message: e, id: 'GET_LAST_ACTIVE_POLL', statusCode: 400 });
  }
};

exports.getStreamingPoll = async ({ userId, streamingDuration }) => {
  try {
    const now = (new Date()).getTime();
    const before = now - streamingDuration;
    const {
      Items: [
        data
      ]
    } = await ddb.query({
      TableName: 'web-poll',
      IndexName: 'userId-stopTimeStamp-index',
      KeyConditionExpression: '#userId = :userId',
      FilterExpression: `streamingStart BETWEEN :before AND :now`,
      ExpressionAttributeValues: {
        ':before': before,
        ':now': now,
        ':userId': userId
      },
      ExpressionAttributeNames: {
        '#userId': 'userId'
      }
    }).promise();
    return data || null;
  } catch (e) {
    throw new BallotError({
      message: e,
      id: 'GET_STREAMING_POLL',
      statusCode: 500
    });
  }
};
