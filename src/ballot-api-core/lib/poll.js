import { Op } from 'sequelize';
import sequelize from '../../lib/database';
import BallotError from '../lib/BallotError';
import ActivePollId from '../../models/active_poll_id';
import AnalyticsOptionSource from '../../models/analytics_option_source';
import Poll from '../../models/poll';
import WebPoll from '../../models/web_poll';
import PollSetting from '../../models/poll_settings';
import * as PollGroup from './pollGroup';
import PollOption from '../../models/poll_option';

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
 * @property {String} answerBorderColor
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
    const pid = +pollId;
    const data = await AnalyticsOptionSource.findOne({
      where: { pollId: pid },
    });

    const counts = {};
    let totalVotes = 0;

    if (data) {
      const rawData = data.get({ plain: true }).Overall || {};
      for (const optionKey in rawData) {
        const optionId = +optionKey.replace('id', '');
        counts[optionId] = rawData[optionKey];
        totalVotes += rawData[optionKey];
      }
    }

    // Normalize percentages (0-100) for all poll types - consistent with WebSocket broadcast
    const percentages = {};
    for (const optionId in counts) {
      percentages[optionId] = totalVotes
        ? Math.round((counts[optionId] / totalVotes) * 100 * 100) / 100
        : 0;
    }

    const poll = await Poll.findOne({
      where: { id: pid },
      attributes: ['type']
    });
    const typeLabel = poll && poll.type === 'ranking' ? 'ranking' : 'poll';

    const out = { percentages, counts: { ...counts }, total: totalVotes };
    if (totalVotes > 0) {
      const optsCount = Object.keys(counts).length;
      console.log('[PollResults] pollId=%s type=%s total=%d options=%d', pid, typeLabel, totalVotes, optsCount);
    }
    return out;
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
  const pollSetting = poll && poll.poll_setting ? poll.poll_setting : {};
  const questionId = webPoll && webPoll.questions && webPoll.questions[0] && webPoll.questions[0].id;
  let correctRankById = {};
  if (questionId) {
    try {
      const rdsOptions = await PollOption.findAll({
        where: {
          questionId: +questionId,
        },
        raw: true,
      });
      correctRankById = (rdsOptions || []).reduce((acc, option) => {
        if (option.correctRank != null) {
          acc[+option.id] = option.correctRank;
        }
        return acc;
      }, {});
    } catch (e) {
      correctRankById = {};
    }
  }

  const resolveTimeLimit = () => {
    const fromWeb = Number(webPoll.timeLimit);
    if (Number.isFinite(fromWeb) && fromWeb !== -1 && fromWeb > 0) {
      return fromWeb;
    }
    const fromRds = Number(pollSetting.WEBTimeLimit);
    if (Number.isFinite(fromRds) && fromRds !== -1 && fromRds > 0) {
      return fromRds;
    }
    return -1;
  };

  const resolveShowCorrectOption = () => {
    if (webPoll.showCorrectOption != null) {
      return webPoll.showCorrectOption;
    }
    if (pollSetting.WEBShowCorrectOption != null) {
      return pollSetting.WEBShowCorrectOption;
    }
    return !!pollSetting.correctOrder;
  };

  const resolveCorrectOptionPoints = () => {
    const fromWeb = webPoll.correctOptionPoints;
    if (fromWeb != null && fromWeb !== false && fromWeb !== '') {
      return fromWeb;
    }
    return pollSetting.WEBCorrectOptionPoints != null ? pollSetting.WEBCorrectOptionPoints : null;
  };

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
      WEBHeaderVideoURL: poll && poll.poll_setting ? poll.poll_setting.WEBHeaderVideoURL : null,
      WEBHeaderMediaType: poll && poll.poll_setting ? poll.poll_setting.WEBHeaderMediaType : 'image',
      WEBShowCorrectOption: resolveShowCorrectOption(),
      WEBCanSkip: webPoll.canSkip,
      WEBTimeLimit: resolveTimeLimit(),
      WEBCorrectOptionId: webPoll.correctOptionId,
      WEBCorrectAnswerText: webPoll.correctAnswerText,
      WEBCorrectOptionPoints: resolveCorrectOptionPoints(),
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
      answerBorderColor: webPoll.answerBorderColor,
      answerTextColor: webPoll.answerTextColor,
      hoverAnswerBackgroundColor: webPoll.hoverAnswerBackgroundColor,
      hoverAnswerTextColor: webPoll.hoverAnswerTextColor,
      cornerStyle: webPoll.cornerStyle,
      fontProvider: webPoll.fontProvider,
      stayTunedBackground: webPoll.stayTunedBackground,
      stayTunedTemplate: webPoll.stayTunedTemplate,
      isOptInEnabled: poll && poll.poll_setting ? poll.poll_setting.isOptInEnabled : false,
      optInText: poll && poll.poll_setting ? poll.poll_setting.optInText : '',
      WEBAnswerFeedbackEnabled: poll && poll.poll_setting ? poll.poll_setting.WEBAnswerFeedbackEnabled : false,
      WEBCorrectAnswerFeedback: poll && poll.poll_setting ? poll.poll_setting.WEBCorrectAnswerFeedback : null,
      WEBIncorrectAnswerFeedback: poll && poll.poll_setting ? poll.poll_setting.WEBIncorrectAnswerFeedback : null,
      WEBAnswerFeedbackURL: poll && poll.poll_setting ? poll.poll_setting.WEBAnswerFeedbackURL : null,
      WEBAnswerFeedbackURLLabel: poll && poll.poll_setting ? poll.poll_setting.WEBAnswerFeedbackURLLabel : null,
      randomize: poll && poll.poll_setting && poll.poll_setting.randomize != null
        ? poll.poll_setting.randomize
        : true,
      correctOrder: poll && poll.poll_setting ? poll.poll_setting.correctOrder : false,
      restrictedValidationEnabled: poll && poll.poll_setting ? poll.poll_setting.restrictedValidationEnabled : false,
      restrictedValidationCount: poll && poll.poll_setting ? poll.poll_setting.restrictedValidationCount : null,
    },
    poll_questions: [
      {
        question: webPoll.questions[0].text,
        description: webPoll.questions[0].description,
        poll_options: webPoll.questions[0].options.map(
          ({ id, text, image, nextLink, nextLinkType, order, correctRank }) => ({
            id,
            optionText: text,
            percentage: 0,
            image,
            nextLink,
            nextLinkType,
            order,
            correctRank: correctRank != null ? correctRank : correctRankById[+id],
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
  templateDescriptor.brandingName = poll && poll.brandingName;
  templateDescriptor.brandingImage = poll && poll.brandingImage;
  templateDescriptor.brandingLink = poll && poll.brandingLink;
  templateDescriptor.logo = poll && poll.logo;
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
