import { Op } from 'sequelize';
import sequelize from '../../lib/database';
import BallotError from '../lib/BallotError';
import ActivePollId from '../../models/active_poll_id';
import AnalyticsOptionSource from '../../models/analytics_option_source';
import Poll from '../../models/poll';
import WebPoll from '../../models/web_poll';
import PollSetting from '../../models/poll_settings';
import PollVoter from '../../models/poll_voter';
import PollQuestion from '../../models/poll_question';
import PollOption from '../../models/poll_option';
import * as PollGroup from './pollGroup';

/**
 * @typedef {Object} Poll
 * @property {Number} pollId
 * @property {Number} userId
 * @property {Boolean} textReplyEnabled
 * @property {Number} phoneNumber
 * @property {Number} created
 * @property {Boolean} isActive
 * @property {Boolean} isScheduled
 * @property {Number} lastUpdated
 * @property {Boolean} CMS_ON
 * @property {Boolean} TW_ON
 * @property {Boolean} FB_ON
 * @property {Boolean} WEB_ON
 * @property {Boolean} SMS_ON
 * @property {Number} generalLimit
 * @property {Number} generalLimitPeriod
 * @property {String} textReply
 * @property {String} question
 * @property {String} whitelistId
 * @property {Boolean} anonymityEnabled
 * @property {Boolean} profanityFilterEnabled
 * @property {Array<*>} options
 * @property {Object} schedule
 */

/**
 * @typedef {Object} Question
 * @property {String} text
 * @property {Number} id
 * @property {Number} order
 * @property {Option[]} options
 */

/**
 * @typedef {Object} Option
 * @property {Boolean} nextLinkType
 * @property {*} image
 * @property {String} text
 * @property {Number} id
 * @property {*} nextLink
 * @property {Number} order
 */

/**
 * @typedef {Object} WebPoll
 * @property {Number} pollId
 * @property {String} templateType
 * @property {Boolean} keywordsEnabled
 * @property {Number} generalLimit
 * @property {Boolean} preloaderEnabled
 * @property {Number} stopTimeStamp
 * @property {Number|null} correctOptionId
 * @property {Boolean} isHorizontal
 * @property {Boolean} storyLinkText
 * @property {String} generalLimitPeriod
 * @property {Boolean} correctOptionPoints
 * @property {String} fontId
 * @property {String} stayTunedBackground
 * @property {*} storyLinkImage
 * @property {*} storyLinkURL
 * @property {Number} userId
 * @property {String} answerTextColor
 * @property {String} callToActionSelectedBackground
 * @property {String} cornerStyle
 * @property {String} fontProvider
 * @property {Question[]} questions
 * @property {String} stayTunedTemplate
 * @property {String} nextType
 * @property {String} questionTextColor
 * @property {Boolean} multiSelect
 * @property {String} callToActionText
 * @property {*} nextLinkButtonTitle
 * @property {*} nextPollId
 * @property {Boolean} votingEnabled
 * @property {Boolean} isActive
 * @property {Boolean} scheduledStart
 * @property {Boolean} showCorrectOption
 * @property {Boolean} canSkip
 * @property {Number} timeLimit
 * @property {String} answerBackgroundColor
 * @property {String} backgroundName
 * @property {String} templateName
 * @property {String|null} correctAnswerText
 * @property {Boolean} resultsPageText
 * @property {Boolean} scheduledStop
 * @property {String} onPollClosing
 * @property {Boolean} scheduled
 * @property {Boolean} resultsEnabled
 * @property {String} type
 */

export const getActivePollIdByUserId = async (userId) => {
  try {
    const poll = await ActivePollId.findOne({
      where: { userId },
    });
    return poll ? poll.get({ plain: true }) : null;
  } catch (e) {
    throw new BallotError({
      message: e,
      id: 'GET_ACTIVE_POLL_ID_BY_USER_ID',
      statusCode: 400,
    });
  }
};

export const getActivePollByUserIdFromPoll = async (userId) => {
  try {
    const poll = await Poll.findOne({
      where: { userId, isActive: true, isDeleted: false },
    });
    return { pollId: poll ? poll.get({ plain: true }).id : null };
  } catch (e) {
    throw new BallotError({
      message: e,
      id: 'GET_ACTIVE_POLL_ID_BY_USER_ID',
      statusCode: 400,
    });
  }
};

export const getResults = async (pollId) => {
  try {
    const pollIdNum = +pollId;

    // Get poll type first to determine query strategy
    const pollData = await Poll.findOne({
      where: { id: pollIdNum },
      attributes: ['id', 'type'],
      include: [{
        model: PollQuestion,
        include: [{
          model: PollOption
        }]
      }]
    });

    if (!pollData) {
      throw new BallotError({ id: 'GET_POLL_RESULTS', message: 'Poll not found' });
    }

    const firstQuestion = pollData.poll_questions && pollData.poll_questions[0];
    const options = (firstQuestion && firstQuestion.poll_options) || [];
    const optionsIdsMap = Object.fromEntries(
      options.map((option) => [option.id, 0])
    );

    const result = {
      percentages: { ...optionsIdsMap },
      total: 0,
    };

    // For ranking polls, query all voters and extract points from rankingData
    if (pollData.type === 'ranking') {
      const voters = await PollVoter.findAll({
        where: {
          pollId: pollIdNum,
          rankingData: { [Op.ne]: null }
        },
        attributes: ['rankingData']
      });

      voters.forEach((voter) => {
        const rankingData = voter.rankingData;
        if (Array.isArray(rankingData)) {
          rankingData.forEach((rankedOption) => {
            if (rankedOption && rankedOption.optionId && typeof rankedOption.points === 'number') {
              const optionId = rankedOption.optionId;
              const points = rankedOption.points;
              result.percentages[optionId] = (result.percentages[optionId] || 0) + points;
              result.total += points;
            }
          });
        }
      });
    } else {
      // For regular polls, use optimized grouped query
      const queryResult = await sequelize.query(
        `SELECT optionId, count(*) as vote_count
         FROM poll_voters
         WHERE pollId = :pollId AND optionId IS NOT NULL
         GROUP BY optionId`,
        {
          replacements: { pollId: pollIdNum },
          type: sequelize.QueryTypes.SELECT
        }
      );

      // Process results and calculate percentages in a single pass
      queryResult.forEach((item) => {
        const optionId = item.optionId;
        const voteCount = +item.vote_count;
        result.percentages[optionId] = voteCount;
        result.total += voteCount;
      });

      // Calculate percentages for regular polls
      if (result.total > 0) {
        Object.keys(result.percentages).forEach((optionId) => {
          result.percentages[optionId] = Math.round(
            (result.percentages[optionId] / result.total) * 100 * 100
          ) / 100;
        });
      }
    }

    return result;
  } catch (e) {
    if (e instanceof BallotError) throw e;
    throw new BallotError({
      message: e,
      id: 'GET_POLL_RESULTS',
      statusCode: 400,
    });
  }
};

/**
 * Get poll by ID
 * @param {Number} pollId
 * @returns {Promise<Poll>}
 */
export const getById = async (pollId) => {
  try {
    const data = await Poll.findByPk(+pollId, {
      include: [
        {
          model: PollSetting,
        },
      ],
    });
    return data ? data.get({ plain: true }) : null;
  } catch (e) {
    throw new BallotError({
      message: e,
      id: 'GET_POLL_BY_ID',
      statusCode: 400,
    });
  }
};

const formatPollInfo = async ({ poll, webPoll, keywords }) => {

  const data = {
    id: poll.id,
    isActive: poll.isActive,
    type: poll.type,
    userId: webPoll.userId,
    poll_setting: {
      WEBVotingEnabled: true,
      smsEnabled: poll ? poll.SMS_ON : false,
      WEBBackgroundURI: webPoll.backgroundName,
      WEBHeaderImageURI: webPoll.headerImageURI,
      WEBShowCorrectOption: webPoll.showCorrectOption,
      WEBCanSkip: webPoll.canSkip,
      WEBTimeLimit: webPoll.timeLimit,
      WEBCorrectOptionId: webPoll.correctOptionId,
      WEBCorrectAnswerText: webPoll.correctAnswerText,
      WEBNextType: webPoll.nextType,
      WEBNextPollId: webPoll.nextPollId,
      anonymousVoting: poll ? poll.anonymityEnabled : false,
      WEBTemplateName: webPoll.templateName,
      WEBStoryLinkURL: webPoll.storyLinkURL,
      WEBStoryLinkImage: webPoll.storyLinkImage,
      WEBStoryLinkText: webPoll.storyLinkText,
      generalLimit: webPoll.generalLimit,
      WEBCallToActionText: webPoll.callToActionText,
      WEBNextLinkButtonTitle: webPoll.nextLinkButtonTitle,
      WEBOnPollClosing: webPoll.onPollClosing,
      WEBResultPageText: webPoll.resultsPageText,
      WEBResultsEnabled: webPoll.resultsEnabled,
      WEBCallToActionSelectedBackground: webPoll.callToActionSelectedBackground,
      fontId: webPoll.fontId,
      WEBIsHorizontal: webPoll.isHorizontal,
      WEBMultiSelect: webPoll.multiSelect,
      questionTextColor: webPoll.questionTextColor,
      answerBackgroundColor: webPoll.answerBackgroundColor,
      answerTextColor: webPoll.answerTextColor,
      cornerStyle: webPoll.cornerStyle,
      fontProvider: webPoll.fontProvider,
      stayTunedBackground: webPoll.stayTunedBackground,
      stayTunedTemplate: webPoll.stayTunedTemplate,
      isOptInEnabled: poll && poll.poll_setting ? poll.poll_setting.isOptInEnabled : false,
      optInText: poll && poll.poll_setting ? poll.poll_setting.optInText : '',
    },
    poll_questions: [
      {
        question: webPoll.questions[0].text,
        description: webPoll.questions[0].description,
        poll_options: webPoll.questions[0].options.map(
          ({ id, text, image, nextLink, nextLinkType }) => ({
            id,
            optionText: text,
            percentage: 0,
            image,
            nextLink,
            nextLinkType,
          }),
        ),
      },
    ],
  };

  // Handle authentication methods based on poll type
  if (poll && poll.poll_setting && poll.poll_setting.product === 'pollGroup') {
    try {
      const pollGroupData = await PollGroup.getPollGroupById(poll.pollGroupId);
      data.poll_setting.authenticationMethods = pollGroupData ? pollGroupData.authenticationMethods : {};
    } catch (error) {
      data.poll_setting.authenticationMethods = {};
    }
  } else if (poll && poll.poll_setting) {
    data.poll_setting.authenticationMethods = {
      email: poll.poll_setting.authenticationEmail || false,
      passwordFree: poll.poll_setting.authenticationPasswordFree || false,
      facebook: poll.poll_setting.authenticationFacebook || false,
      google: poll.poll_setting.authenticationGoogle || false,
      microsoft: poll.poll_setting.authenticationMicrosoft || false,
    };
  } else {
    data.poll_setting.authenticationMethods = {};
  }

  if ((webPoll || {}).keywordsEnabled) {
    keywords.length &&
      data.poll_questions[0].poll_options.map((option) => {
        keywords.map((item) => {
          if (option.optionText === item.optionText) {
            option.keyword = item.keyword;
          }
        });
      });
  }
  return data;
};

export const getViewModel = async ({ poll, webPoll, keywords, viewType }) => {
  const templateDescriptor = {};
  if (!webPoll) {
    return templateDescriptor;
  }
  if (viewType === 'dynamic' && webPoll.onPollClosing === 'hide' && !webPoll.isActive) {
    templateDescriptor.templateName = 'awaitNewActivePoll';
  } else {
    templateDescriptor.templateName = webPoll.templateName || 'general';
  }
  templateDescriptor.initPollId = (webPoll || {}).pollId;
  templateDescriptor.pollLink = `${process.env.SERVER_ORIGIN}${process.env.API_ROOT}/play/${webPoll.pollId}`;
  templateDescriptor.pollInfo = await formatPollInfo({ poll, webPoll, keywords });
  return templateDescriptor;
};

/**
 * Get polls by userId
 * @param {Number} userId
 * @returns {Promise<WebPoll[]>}
 */
export const getWebPollsByUserId = async (userId) => {
  try {
    const webPolls = await WebPoll.findAll({
      where: { userId },
      order: [['stopTimeStamp', 'DESC']],
      include: [{
        model: Poll,
        attributes: ['type']
      }],
      raw: true,
    });

    return webPolls;
  } catch (err) {
    throw new BallotError({
      message: err,
      id: 'GET_POLLS_BY_USER_ID',
    });
  }
};
