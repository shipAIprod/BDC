import { Op } from 'sequelize';
import WebPoll from '../../models/web_poll';
import Poll from '../../models/poll';
import BallotError from './BallotError';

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
export const getByPollId = async (pollId) => {
  console.log('getByPollId: START');
  console.log('getByPollId: pollId:', pollId);
  try {
    const data = await WebPoll.findOne({
      where: {
        pollId: +pollId,
      },
      include: [
        {
          model: Poll,
          attributes: ['type'],
        },
      ],
    });
    console.log('getByPollId: data:', data);
    return data ? data.get({ plain: true }) : null;
  } catch (e) {
    console.log('getByPollId: ERROR:', e);
    throw new BallotError({
      message: e,
      id: 'GET_WEB_POLL_BY_ID',
      statusCode: 500,
    });
  }
};

export const getLastActivePoll = async (userId) => {
  try {
    const data = await WebPoll.findOne({
      where: {
        userId: userId,
        isActive: false,
      },
      order: [['stopTimeStamp', 'DESC']],
      limit: 1,
    });
    return data ? data.get({ plain: true }) : null;
  } catch (e) {
    throw new BallotError({
      message: e,
      id: 'GET_LAST_ACTIVE_POLL',
      statusCode: 400,
    });
  }
};

export const getStreamingPoll = async ({ userId, streamingDuration }) => {
  try {
    const now = new Date().getTime();
    const before = now - streamingDuration;
    const data = await WebPoll.findOne({
      where: {
        userId: userId,
        streamingStart: {
          [Op.between]: [before, now],
        },
      },
    });
    return data ? data.get({ plain: true }) : null;
  } catch (e) {
    throw new BallotError({
      message: e,
      id: 'GET_STREAMING_POLL',
      statusCode: 500,
    });
  }
};
