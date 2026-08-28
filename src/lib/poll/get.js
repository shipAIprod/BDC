import { Op } from 'sequelize';
import sequelize from '../database';
import { get } from 'lodash';
import moment from 'moment';

import User from '../../models/user';
import Poll from '../../models/poll';
import PollQuestion from '../../models/poll_question';
import PollOption from '../../models/poll_option';
import PollSettings from '../../models/poll_settings';
import Template from '../../models/template';
import ActivePollId from '../../models/active_poll_id';
import AnalyticsOptionSource from '../../models/analytics_option_source';
import PollVoter from '../../models/poll_voter';
import BallotError from '../errors/BallotError';
import Cache from '../../helpers/cache';

/**
 * @typedef Poll
 * @property {number} id
 * @property {number} userId
 * @property {bool} isActive
 * @property {Date} stopDate
 * @property {bool} isDeleted
 * @property {'poll'|'qa'|'wordCloud'} type
 * @property {number} position
 * @property {PollSetting} poll_setting
 */

/** @typedef {'orange'|'party'|'spectrum'|'custom'} StayTunedTemplate */

/**
 * @typedef PollSetting
 * @property {number} id
 * @property {number} pollId
 * @property {bool} cmsEnabled
 * @property {bool} scheduled
 * @property {Date} scheduledStart
 * @property {Date} scheduledStop
 * @property {bool} twitterEnabled
 * @property {bool} facebookEnabled
 * @property {bool} anonymousVoting
 * @property {number} generalLimit
 * @property {string} generalLimitPeriod
 * @property {string} fbPollingType
 * @property {string} fbPage
 * @property {string} fbPostId
 * @property {bool} WEBVotingEnabled
 * @property {bool} smsEnabled
 * @property {number} cmsVotingLimit
 * @property {number} numTweetReposts
 * @property {number} numFBReposts
 * @property {string} WEBTemplateName
 * @property {string} WEBBackgroundURI
 * @property {string} WEBOnPollClosing
 * @property {StayTunedTemplate} stayTunedTemplate
 * @property {string} stayTunedBackground
 * @property {bool} WEBWidgetVoting
 * @property {string} WEBStoryLinkURL
 * @property {string} WEBStoryLinkText
 * @property {string} WEBStoryLinkImage
 * @property {string} WEBNextLinkButtonTitle
 * @property {number} WEBNextPollId
 * @property {string} WEBNextType
 * @property {bool} WEBResultsEnabled
 * @property {bool} WEBShowCorrectOption
 * @property {bool} WEBCanSkip
 * @property {bool} WEBTimeLimit
 * @property {number} WEBCorrectOptionId
 * @property {string} WEBCorrectAnswerText
 * @property {number} WEBCorrectOptionPoints
 * @property {string} WEBResultPageText
 * @property {string} WEBCallToActionText
 * @property {string} WEBCallToActionSelectedBackground
 * @property {bool} twitterRepost
 * @property {string} textReply
 * @property {string} TWText
 * @property {Date} TWLastPostDateTime
 * @property {string} TWImage
 * @property {string} TWPollType
 * @property {string} TWPostId
 * @property {bool} keywordsEnabled
 * @property {bool} feedbackUpvotingEnabled
 * @property {bool} feedbackModerationEnabled
 * @property {bool} profanityFilterEnabled
 * @property {string} fontId
 * @property {string} fontProvider
 * @property {bool} isPrivate
 */

export const activePollIdByAccountName = async (accountName) => {
  try {
    const user = await User.findOne({
      include: {
        model: Poll,
        where: {
          isActive: true,
        },
      },
      where: {
        accountName,
      },
    });

    if (!user || !user.polls || !user.polls.length) return null;

    return user.polls[0].id;
  } catch (err) {
    throw new BallotError({ id: 'GET_ACTIVE_POLL_ID', message: err });
  }
};

export const activePollIdByUserId = async (userId) => {
  try {
    const activePollId = await ActivePollId.findOne({
      where: { userId },
    });
    return activePollId.get({ plain: true });
  } catch (e) {
    throw new BallotError({ message: e, id: 'GET_ACTIVE_POLL_ID_BY_USER_ID' });
  }
};

const getLastActivePoll = async (accountName) => {
  try {
    const user = await User.findOne({ where: { accountName } });
    if (!user || !user.id) return null;

    const [poll] = await Poll.findAll({
      order: [['stopDate', 'DESC']],
      limit: 1,
      where: { isActive: false, userId: user.id, isDeleted: false },
      include: [{ model: PollQuestion, include: PollOption }, PollSettings],
    });

    if (user.logo) poll.userLogo = user.logo;

    return poll;
  } catch (err) {
    throw new BallotError({ id: 'GET_LAST_ACTIVE_POLL', message: err });
  }
};

export const getActivePollByAccount = async (accountName) => {
  try {
    const user = await User.findOne({
      where: { accountName },
      include: [
        {
          model: Poll,
          where: { isActive: true, isDeleted: false },
          include: [{ model: PollQuestion, include: PollOption }, PollSettings],
        },
      ],
    });

    if (user && user.polls && user.polls.length) {
      if (user.logo) {
        user.polls[0].userLogo = user.logo;
      }
      return user.polls[0];
    }

    return await getLastActivePoll(accountName);
  } catch (err) {
    throw new BallotError({ id: 'GET_ACTIVE_POLL_BY_ACCOUNT', message: err });
  }
};

export const hasActivePoll = async (userId) => {
  try {
    const poll = await Poll.findOne({ where: { isActive: true, userId } });
    return poll ? { id: poll.id } : false;
  } catch (err) {
    throw new BallotError({ id: 'HAS_ACTIVE_POLL', message: err });
  }
};

const getUserLogo = (userId) =>
  User.findOne({
    where: {
      userId,
    },
    attributes: ['logo'],
  }).then((user) => user.logo);

/**
 * @param {Number} pollId
 * @param {Boolean} getLogo
 * @returns {Promise<Poll>}
 */
export const byId = async (pollId, getLogo = true) => {
  try {
    const pollModel = await Poll.findOne({
      where: {
        id: pollId,
        isDeleted: 0,
      },
      include: [
        {
          model: PollQuestion,
          include: PollOption,
        },
        PollSettings,
      ],
    });

    if (!pollModel) {
      return null;
    }

    const poll = pollModel.toJSON();

    if (getLogo) {
      const logo = await getUserLogo(poll.userId);
      if (logo) poll.userLogo = logo;
    }

    return poll;
  } catch (err) {
    throw new BallotError({ id: 'GET_POLL_BY_ID' });
  }
};

export const byIdAndUserId = async (pollId, userId) => {
  try {
    const pollData = await Poll.findOne({
      where: {
        id: +pollId,
        userId: +userId,
        isDeleted: false,
      },
      include: [
        {
          model: PollQuestion,
          include: PollOption,
        },
        PollSettings,
      ],
    });

    if (!pollData)
      throw new BallotError({
        id: 'POLL_BY_ID_AND_USER_ID',
        message: 'Poll not found',
        statusCode: 404,
      });

    const poll = pollData.toJSON();

    if (poll.poll_setting.WEBVotingEnabled) {
      poll.poll_setting.WEBTemplateType = await getWebTemplateClass(poll);
    }

    return poll;
  } catch (err) {
    if (err instanceof BallotError) throw err;
    throw new BallotError({ id: 'POLL_BY_ID_AND_USER_ID', message: err });
  }
};

const getWebTemplateClass = async (poll) =>
  Template.findOne({
    where: {
      title: poll.poll_setting.WEBTemplateName || 'nextGen',
    },
    attributes: ['class'],
  }).then((template) => template.class);

export const active = async (userId) => {
  try {
    const poll = await Poll.findOne({
      where: { isActive: true, userId: +userId },
      include: [{ model: PollQuestion, include: PollOption }, PollSettings],
    });
    return poll ? poll.get({ plain: true }) : null;
  } catch (err) {
    throw new BallotError({ id: 'GET_ACTIVE', message: err });
  }
};

export const latestPollByUserId = async (userId) => {
  try {
    return await Poll.findOne({
      where: {
        userId,
        isDeleted: 0,
      },
      include: [PollSettings],
      order: [['createdAt', 'DESC']],
    });
  } catch (err) {
    throw new BallotError({ id: 'GET_LATEST_POLL', message: err });
  }
};

export const minimalPollList = async (userId) => {
  try {
    return await Poll.findAll({
      where: {
        userId,
        isDeleted: false,
      },
      order: [['position', 'ASC']],
      include: [
        {
          model: PollQuestion,
          include: PollOption,
        },
        { model: PollSettings },
      ],
    }).map((el) => el.get({ plain: true }));
  } catch (err) {
    throw new BallotError({ id: 'GET_MINIMAL_POLL_LIST', message: err });
  }
};

const getVotePercentages = async (pollId) => {
  try {
    const result = await AnalyticsOptionSource.findOne({
      where: { pollId },
    });
    return result.get({ plain: true });
  } catch (err) {
    throw new BallotError({ id: 'GET_VOTE_PERCENTAGES', message: err });
  }
};

export const batchGetVotePercentages = async (pollIds) => {
  try {
    if (!pollIds || pollIds.length === 0) {
      return {};
    }

    const results = {};

    // Initialize results for all pollIds
    pollIds.forEach((pollId) => {
      results[pollId] = {};
    });

    // Get poll types directly from Poll table (more efficient than querying poll_voters)
    const polls = await Poll.findAll({
      where: {
        id: { [Op.in]: pollIds },
      },
      attributes: ['id', 'type'],
    });

    // Separate polls by type
    const rankingPollIds = polls
      .filter((poll) => poll.type === 'ranking')
      .map((poll) => poll.id);
    const oePollIds = polls
      .filter((poll) => poll.type === 'qa' || poll.type === 'wordCloud')
      .map((poll) => poll.id);
    const regularPollIds = polls
      .filter((poll) => poll.type !== 'ranking' && poll.type !== 'qa')
      .map((poll) => poll.id);

    // Handle ranking polls: count total voters
    if (rankingPollIds.length > 0) {
      const rankingVoteCounts = await sequelize.query(
        `SELECT pollId, COUNT(*) as voteCount
         FROM poll_voters
         WHERE pollId IN (:pollIds)
         GROUP BY pollId`,
        {
          replacements: { pollIds: rankingPollIds },
          type: sequelize.QueryTypes.SELECT,
        }
      );

      rankingVoteCounts.forEach((item) => {
        // For ranking polls, store total count using _total key
        results[item.pollId] = { _total: parseInt(item.voteCount, 10) || 0 };
      });
    }

    // Handle OE polls: count total voters
    if (oePollIds.length > 0) {
      const oeVoteCounts = await sequelize.query(
        `SELECT pollId, COUNT(*) as voteCount
         FROM feedback
         WHERE pollId IN (:pollIds)
         GROUP BY pollId`,
        {
          replacements: { pollIds: oePollIds },
          type: sequelize.QueryTypes.SELECT,
        }
      );

      oeVoteCounts.forEach((item) => {
        results[item.pollId] = { _total: parseInt(item.voteCount, 10) || 0 };
      });
    }

    // Handle regular polls: count votes per optionId using optimized GROUP BY query
    if (regularPollIds.length > 0) {
      const regularVoteCounts = await sequelize.query(
        `SELECT pollId, optionId, COUNT(*) as voteCount
         FROM poll_voters
         WHERE pollId IN (:pollIds) AND optionId IS NOT NULL
         GROUP BY pollId, optionId`,
        {
          replacements: { pollIds: regularPollIds },
          type: sequelize.QueryTypes.SELECT,
        }
      );

      regularVoteCounts.forEach((item) => {
        const pollId = item.pollId;
        const optionId = item.optionId;
        const voteCount = parseInt(item.voteCount, 10) || 0;

        if (!results[pollId]) {
          results[pollId] = {};
        }

        // Use the same key format as analytics_option_source: id{optionId}
        results[pollId][`id${optionId}`] = voteCount;
      });
    }

    return results;
  } catch (err) {
    throw new BallotError({ id: 'BATCH_GET_VOTE_PERCENTAGES', message: err });
  }
};

export const paginatedList = async ({
  userId,
  product,
  page,
  limit,
  filter,
  question,
}) => {
  try {
    const offset = (page && parseInt(page) && parseInt(page) - 1) || 0;
    limit = (limit && parseInt(limit)) || 10;
    const pollSettingsWhere = {
      id: { [Op.gt]: 0 },
      product,
    };
    if (filter) {
      const allowedFilterValues = [
        'facebookEnabled',
        'twitterEnabled',
        'WEBVotingEnabled',
        'smsEnabled',
        'scheduled',
      ];
      for (let i = 0; i < filter.length; i++) {
        if (allowedFilterValues.includes(filter[i])) {
          pollSettingsWhere[filter[i]] = 1;
        }
      }
    }

    const polls = await Poll.findAll({
      where: {
        userId,
        isDeleted: false,
      },
      order: [['isActive', 'DESC'], ['position', 'ASC']],
      limit,
      offset: offset * limit,
      include: [
        {
          model: PollQuestion,
          where: {
            question: question
              ? {
                  [Op.like]: `%${question}%`,
                }
              : {
                  [Op.ne]: null,
                },
          },
          include: PollOption,
        },
        {
          model: PollSettings,
          include: [
            {
              model: Poll,
              include: {
                model: PollQuestion,
                attributes: ['question'],
              },
              attributes: ['id'],
            },
          ],
          where: pollSettingsWhere,
        },
      ],
    });

    if (!polls.length) return [];

    // Get all poll IDs
    const pollIds = polls.map((poll) => poll.id);

    // Batch fetch percentages for all polls at once
    const percentages = await batchGetVotePercentages(pollIds);

    // Attach vote counts to polls
    polls.forEach((poll, index) => {
      const percentage = percentages[poll.id] || {};
      // For ranking polls, check for _total key; for regular polls, sum all option counts
      if (percentage._total !== undefined) {
        polls[index].dataValues.voteCount = percentage._total;
      } else {
        polls[index].dataValues.voteCount = Object.keys(percentage).reduce(
          (sum, key) =>
            percentage.hasOwnProperty(key) ? sum + percentage[key] : sum,
          0
        );
      }
    });

    return polls;
  } catch (err) {
    throw new BallotError({ id: 'GET_PAGINATED_LIST', message: err });
  }
};

/**
 * Calculate vote counts from percentages returned by batchGetVotePercentages
 * @param {Object} percentages - Object mapping pollId to percentage data
 * @returns {Object} - Object mapping pollId to voteCount
 */
export const calculateVoteCounts = (percentages) => {
  const voteCounts = {};
  Object.keys(percentages).forEach((pollId) => {
    const percentage = percentages[pollId] || {};
    // For ranking polls, check for _total key; for regular polls, sum all option counts
    if (percentage._total !== undefined) {
      voteCounts[pollId] = percentage._total;
    } else {
      voteCounts[pollId] = Object.keys(percentage).reduce(
        (sum, key) =>
          percentage.hasOwnProperty(key) ? sum + percentage[key] : sum,
        0
      );
    }
  });
  return voteCounts;
};

/**
 * Unique participant keys per poll (voterId for MC/ranking, author for QA/word cloud).
 * @param {Array<number>} pollIds
 * @returns {Promise<Object<string, string[]>>}
 */
export const getUniqueParticipantIdsByPollIds = async (pollIds) => {
  const results = {};
  if (!pollIds || !pollIds.length) {
    return results;
  }

  pollIds.forEach((pollId) => {
    results[pollId] = [];
  });

  try {
    const polls = await Poll.findAll({
      where: {
        id: { [Op.in]: pollIds },
      },
      attributes: ['id', 'type'],
    });

    const oePollIds = polls
      .filter((poll) => poll.type === 'qa' || poll.type === 'wordCloud')
      .map((poll) => poll.id);
    const votePollIds = polls
      .filter((poll) => poll.type !== 'qa' && poll.type !== 'wordCloud')
      .map((poll) => poll.id);

    if (votePollIds.length > 0) {
      const rows = await sequelize.query(
        `SELECT pollId, voterId
         FROM poll_voters
         WHERE pollId IN (:pollIds) AND voterId IS NOT NULL AND voterId != ''
         GROUP BY pollId, voterId`,
        {
          replacements: { pollIds: votePollIds },
          type: sequelize.QueryTypes.SELECT,
        }
      );
      rows.forEach((row) => {
        if (!results[row.pollId]) {
          results[row.pollId] = [];
        }
        results[row.pollId].push(String(row.voterId));
      });
    }

    if (oePollIds.length > 0) {
      const rows = await sequelize.query(
        `SELECT pollId, author
         FROM feedback
         WHERE pollId IN (:pollIds) AND author IS NOT NULL AND author != ''
         GROUP BY pollId, author`,
        {
          replacements: { pollIds: oePollIds },
          type: sequelize.QueryTypes.SELECT,
        }
      );
      rows.forEach((row) => {
        if (!results[row.pollId]) {
          results[row.pollId] = [];
        }
        results[row.pollId].push(String(row.author));
      });
    }

    return results;
  } catch (err) {
    throw new BallotError({ id: 'GET_UNIQUE_PARTICIPANTS_BY_POLL_IDS', message: err });
  }
};

export const publicList = async ({ lowerLimit, upperLimit }) => {
  try {
    return await User.findAll({
      attributes: ['userId'],
      where: {
        planId: 1,
      },
      /*
          duplicating: false is required due to a known bug
          https://github.com/sequelize/sequelize/issues/3007
          https://github.com/sequelize/sequelize/issues/6073
        */
      offset: lowerLimit,
      limit: upperLimit - lowerLimit,
      include: [
        {
          model: Poll,
          attributes: ['id', 'userId', 'isDeleted'],
          where: {
            isDeleted: false,
          },
          duplicating: false,
          order: [['id', 'DESC']],
          include: [
            {
              model: PollQuestion,
              duplicating: false,
              attributes: ['pollId', 'question'],
            },
          ],
        },
      ],
    });
  } catch (err) {
    throw new BallotError({ id: 'GET_PUBLIC_LIST', message: err });
  }
};

export const totalPollCount = async () => {
  try {
    const res = await User.findAndCountAll({
      attributes: ['userId'],
      where: {
        planId: 1,
      },
      include: [
        {
          model: Poll,
          attributes: ['id', 'userId', 'isDeleted'],
          where: {
            isDeleted: false,
          },
        },
      ],
    });

    return res.count;
  } catch (err) {
    throw new BallotError({ id: 'TOTAL_POLL_COUNT', message: err });
  }
};

export const latestPollQuestions = async (userId) => {
  try {
    return await PollQuestion.findAll({
      include: [
        {
          model: Poll,
          where: {
            userId,
            isDeleted: false,
          },
          include: [
            {
              attributes: ['WEBVotingEnabled'],
              model: PollSettings,
              where: {
                WEBVotingEnabled: true,
              },
            },
          ],
        },
      ],
    });
  } catch (err) {
    throw new BallotError({ id: 'LATEST_POLL_QUESTIONS', message: err });
  }
};

export const pollAnalytics = async (pollId, type = 'poll') => {
  try {
    const pollIdNum = +pollId;

    // Get poll type first to determine query strategy
    const poll = await Poll.findOne({
      where: { id: pollIdNum },
      attributes: ['id', 'type'],
      include: [{
        model: PollQuestion,
        include: [{
          model: PollOption
        }]
      }]
    });

    if (!poll) {
      throw new BallotError({ id: 'POLL_ANALYTICS', message: 'Poll not found' });
    }

    // Build options map more efficiently
    const firstQuestion = poll.poll_questions && poll.poll_questions[0];
    const options = (firstQuestion && firstQuestion.poll_options) || [];
    const optionsIdsMap = Object.fromEntries(
      options.map((option) => [`id${option.id}`, 0])
    );

    // Initialize result structure with shared map reference (more memory efficient)
    const sourceKeys = ['Overall', 'CMS', 'FB', 'TW', 'SMS', 'WEB'];
    const result = {
      pollId: pollIdNum,
      ...Object.fromEntries(
        sourceKeys.map((key) => [key, { ...optionsIdsMap }])
      )
    };

    if (type === 'ranking') {
      const voters = await PollVoter.findAll({
        where: {
          pollId: pollIdNum,
          rankingData: { [Op.ne]: null }
        },
        attributes: ['rankingData', 'source']
      });
      const totalVotes = type === 'ranking' ? await PollVoter.count({ where: { pollId: pollIdNum } }) : null;

      voters.forEach((voter) => {
        const pointsOptionIds = voter.rankingData.map((option) => ({
          optionId: option.optionId,
          points: option.points,
        }));
        pointsOptionIds.forEach((pointsOptionId) => {
          const { optionId, points } = pointsOptionId;
          const optionKey = `id${optionId}`;
          result[voter.source][optionKey] = (result[voter.source][optionKey] || 0) + points;
          // Accumulate overall points
          result.Overall[optionKey] = (result.Overall[optionKey] || 0) + points;
        });
        result.totalVotes = totalVotes;
      });
    } else {
      // For regular polls, use optimized grouped query
      const queryResult = await sequelize.query(
        `SELECT source, optionId, count(*) as vote_count
         FROM poll_voters
         WHERE pollId = :pollId AND optionId IS NOT NULL
         GROUP BY source, optionId`,
        {
          replacements: { pollId: pollIdNum },
          type: sequelize.QueryTypes.SELECT
        }
      );
      // Process query results in a single pass
      queryResult.forEach((item) => {
        const optionKey = `id${item.optionId}`;
        const voteCount = +item.vote_count;

        // Set source-specific count
        if (result[item.source]) {
          result[item.source][optionKey] = voteCount;
        }

        // Accumulate overall count
        result.Overall[optionKey] = (result.Overall[optionKey] || 0) + voteCount;
      });
    }

    return result;
  } catch (err) {
    if (err instanceof BallotError) throw err;
    throw new BallotError({ id: 'POLL_ANALYTICS', message: err });
  }
};

export const getByPhoneNumber = async (toPhone, isUsaNumber = false) => {
  const POLL_CACHE_TTL = 30; // seconds
  const cacheKey = `poll:phone:${toPhone}`;

  const cached = await Cache.getJsonCache(cacheKey);
  if (cached) {
    return cached;
  }

  try {
    const phoneNumbers = [String(toPhone)];
    if (toPhone.length === 11 && isUsaNumber) {
      phoneNumbers.push(String(toPhone.substring(1)));
    }
    const poll = await Poll.findOne({
      where: {
        phoneNumber: phoneNumbers.length > 1 ? { [Op.in]: phoneNumbers } : phoneNumbers[0],
        isActive: true
      },
      include: [
        { model: PollSettings },
        { model: PollQuestion, include: PollOption }
      ]
    });

    if (!poll) {
      return null;
    }

    const pollData = poll.toJSON();

    // Transform the data to match the desired format
    const transformed = {
      pollId: pollData.id,
      userId: pollData.userId,
      isActive: !!pollData.isActive,
      type: pollData.type,
      phoneNumber: +pollData.phoneNumber,
      whitelistId: pollData.whitelistId,
      created: pollData.createdAt
        ? new Date(pollData.createdAt).getTime()
        : Date.now(),
      lastUpdated: pollData.updatedAt
        ? new Date(pollData.updatedAt).getTime()
        : Date.now(),

      // Authentication methods
      authenticationMethods: {
        email: !!(
          pollData.poll_setting && pollData.poll_setting.authenticationEmail
        ),
        facebook: !!(
          pollData.poll_setting && pollData.poll_setting.authenticationFacebook
        ),
        google: !!(
          pollData.poll_setting && pollData.poll_setting.authenticationGoogle
        ),
        microsoft: !!(
          pollData.poll_setting && pollData.poll_setting.authenticationMicrosoft
        ),
        passwordFree: !!(
          pollData.poll_setting &&
          pollData.poll_setting.authenticationPasswordFree
        ),
      },

      // Channel flags
      CMS_ON: !!(pollData.poll_setting && pollData.poll_setting.cmsEnabled),
      FB_ON: !!(pollData.poll_setting && pollData.poll_setting.facebookEnabled),
      TW_ON: !!(pollData.poll_setting && pollData.poll_setting.twitterEnabled),
      WEB_ON: !!(
        pollData.poll_setting && pollData.poll_setting.WEBVotingEnabled
      ),
      SMS_ON: !!(pollData.poll_setting && pollData.poll_setting.smsEnabled),

      // Settings
      generalLimit:
        (pollData.poll_setting && pollData.poll_setting.generalLimit) || -1,
      generalLimitPeriod:
        (pollData.poll_setting && pollData.poll_setting.generalLimitPeriod) ||
        'year',
      textReply:
        (pollData.poll_setting && pollData.poll_setting.textReply) || '',
      textReplyEnabled:
        pollData.poll_setting && pollData.poll_setting.smsEnabled ? 1 : 0,
      anonymityEnabled: !!(
        pollData.poll_setting && pollData.poll_setting.anonymousVoting
      ),
      profanityFilterEnabled: !!(
        pollData.poll_setting && pollData.poll_setting.profanityFilterEnabled
      ),
      isScheduled: !!(pollData.poll_setting && pollData.poll_setting.scheduled),

      // Schedule
      schedule: {
        scheduled: !!(pollData.poll_setting && pollData.poll_setting.scheduled),
        scheduledStart:
          pollData.poll_setting && pollData.poll_setting.scheduledStart,
        scheduledStop:
          pollData.poll_setting && pollData.poll_setting.scheduledStop,
      },

      // Question and options
      question:
        (pollData.poll_questions &&
          pollData.poll_questions[0] &&
          pollData.poll_questions[0].question) ||
        '',
      options: [],
    };

    // Process options from poll_questions.poll_options
    if (pollData.poll_questions && pollData.poll_questions.length > 0) {
      pollData.poll_questions.forEach((question) => {
        if (question.poll_options && question.poll_options.length > 0) {
          question.poll_options.forEach((option) => {
            transformed.options.push({
              id: option.id,
              questionId: option.questionId,
              text: option.optionText,
            });
          });
        }
      });
    }

    await Cache.setJsonCache(cacheKey, transformed, POLL_CACHE_TTL);
    return transformed;
  } catch (e) {
    console.error('[getByPhoneNumber] DB error, toPhone:', toPhone,
      'err:', (e && e.message) || e);
    return null;
  }
};

export const getVotersDataByPollIdAndStartTime = async (
  pollId,
  startTime = '2017-01-01'
) => {
  try {
    const minDate = moment(startTime);

    const items = await PollVoter.findAll({
      where: {
        pollId: +pollId,
        dateTime: {
          [Op.gte]: minDate,
        },
        source: {
          [Op.ne]: 'TW',
        },
      },
    });

    return items.map((item) => item.get({ plain: true }));
  } catch (err) {
    throw new BallotError({ id: 'GET_VOTERS_DATA_BY_POLL_ID', message: err });
  }
};

export const getVotersDataByPollIdsAndStartTime = async (
  pollIds,
  startTime = '2017-01-01'
) => {
  const list = await Promise.all(
    pollIds.map((pollId) =>
      getVotersDataByPollIdAndStartTime(pollId, startTime)
    )
  );
  return list.flat();
};

export const getGraphData = (items, startTime = '2017-01-01') => {
  const now = moment();
  const start = moment(startTime, 'YYYY-MM-DD');
  const diff = now.diff(start, 'seconds');

  const itemsCount = 10;

  const countBySubperiod = new Array(itemsCount).fill(0);
  const countBySource = { CMS: 0, FB: 0, SMS: 0, TW: 0, WEB: 0 };
  const subPeriod = (now.unix() - start.unix()) / itemsCount;
  items.forEach((item) => {
    const timeDiff = moment(item.dateTime).unix() - start.unix();
    const index = Math.floor(timeDiff / subPeriod);
    if (index < diff) {
      countBySubperiod[index]++;
    }
    if (countBySource.hasOwnProperty(item.source)) {
      countBySource[item.source]++;
    }
  });

  return {
    total: items.length,
    graphData: countBySubperiod,
    sourceData: countBySource,
  };
};

export const pollVotesDataByStartTime = async (
  pollId,
  startTime = '2017-01-01'
) => {
  try {
    const items = await PollVoter.findAll({
      where: {
        pollId: +pollId,
        dateTime: {
          [Op.gt]: new Date(startTime),
        },
      },
    });

    const plainItems = items.map((item) => item.get({ plain: true }));
    const countBySubperiod = new Array(8).fill(0);
    const countBySource = { CMS: 0, FB: 0, SMS: 0, TW: 0, WEB: 0 };
    const subPeriod = (Date.now() - new Date(startTime).getTime()) / 8;

    plainItems.forEach((item) => {
      const timeDiff =
        new Date(item.dateTime).getTime() - new Date(startTime).getTime();
      const index = Math.floor(timeDiff / subPeriod);
      if (index < 8) {
        countBySubperiod[index]++;
      }
      if (countBySource.hasOwnProperty(item.source)) {
        countBySource[item.source]++;
      }
    });

    return {
      total: plainItems.length,
      graphData: countBySubperiod,
      sourceData: countBySource,
    };
  } catch (err) {
    throw new BallotError({
      id: 'POLL_VOTES_COUNT_BY_STARTTIME',
      message: err,
    });
  }
};

export const pollOwner = async (pollId) => {
  try {
    const poll = await Poll.findOne({
      where: {
        id: +pollId,
        isDeleted: 0,
      },
      attributes: ['userId'],
    });

    return poll.userId;
  } catch (err) {
    throw new BallotError({ id: 'POLL_OWNER', message: err });
  }
};

export const getVotersByPollId = async (pollId, source) => {
  try {
    const items = await PollVoter.findAll({
      where: {
        pollId: +pollId,
        source,
      },
    });
    return items.map((item) => item.get({ plain: true }));
  } catch (err) {
    throw new BallotError({ id: 'VOTERS_BY_POLL_ID', message: err });
  }
};

export const getVoters = async (pollId) => {
  try {
    const items = await PollVoter.findAll({
      where: {
        pollId: +pollId,
      },
    });
    return items.map((item) => item.get({ plain: true }));
  } catch (err) {
    throw new BallotError({ id: 'VOTERS_BY_POLL_ID', message: err });
  }
};

export const byPollByQuestionAndUserId = async (question, userId) => {
  try {
    return await Poll.findOne({
      where: {
        isDeleted: 0,
        userId,
      },
      include: [
        {
          model: PollQuestion,
          where: {
            question,
          },
        },
      ],
    });
  } catch (err) {
    throw new BallotError({ id: 'BY_QUESTION_AND_USER_ID', message: err });
  }
};

export const optionsByQuestionId = async (questionId) => {
  try {
    return await PollOption.findAll({
      where: {
        questionId,
      },
    });
  } catch (err) {
    throw new BallotError({ id: 'POLL_OPTIONS_BY_QUESTION_ID', message: err });
  }
};

export const pollTotalCount = async ({ userId, filter, question }) => {
  try {
    const pollSettingsWhere = { id: { [Op.gt]: 0 } };

    if (filter) {
      const allowedFilterValues = [
        'facebookEnabled',
        'twitterEnabled',
        'WEBVotingEnabled',
        'smsEnabled',
        'scheduled',
      ];
      for (let i = 0; i < filter.length; i++) {
        if (allowedFilterValues.includes(filter[i])) {
          pollSettingsWhere[filter[i]] = 1;
        }
      }
    }

    return await Poll.count({
      where: {
        userId: +userId,
        isDeleted: false,
      },
      include: [
        {
          model: PollSettings,
          where: pollSettingsWhere,
        },
        {
          model: PollQuestion,
          where: {
            question: question
              ? {
                  [Op.like]: `%${question}%`,
                }
              : {
                  [Op.ne]: null,
                },
          },
        },
      ],
      order: [['position', 'ASC']],
    });
  } catch (err) {
    throw new BallotError({ id: 'POLL_TOTAL_COUNT', message: err });
  }
};

export const filterPollsByTextReply = (polls, { filter, replace }) => {
  const matchingSet = [];
  polls.forEach((poll) => {
    if (
      poll.poll_setting &&
      poll.poll_setting.textReply &&
      poll.poll_setting.textReply
        .toLowerCase()
        .indexOf(filter.toLowerCase()) !== -1
    ) {
      if (typeof replace === 'string') {
        poll.poll_setting.textReply = poll.poll_setting.textReply.replace(
          filter,
          replace
        );
      }
      matchingSet.push(poll);
    }
  });
  return matchingSet;
};

export const getPollsByQuestion = async (question) => {
  try {
    return await Poll.findAll({
      where: {
        isDeleted: 0,
      },
      include: [
        {
          model: PollQuestion,
          where: {
            question,
          },
          include: PollOption,
        },
      ],
    });
  } catch (err) {
    throw new BallotError({ id: 'GET_POLLS_BY_QUESTION', message: err });
  }
};

export const getActiveInfoByUserId = async (userId) => {
  try {
    return await User.findOne({
      attributes: ['accountName', 'userId'],
      include: {
        required: false,
        model: Poll,
        where: {
          isActive: true,
          isDeleted: false,
        },
        attributes: ['id', 'userId'],
      },
      where: {
        userId,
      },
    });
  } catch (err) {
    throw new BallotError({ id: 'GET_ACTIVE_INFO_BY_USER_ID', message: err });
  }
};

export const havePollAccess = async (pollId, userId) => {
  try {
    return await Poll.count({
      where: {
        id: +pollId,
        userId: +userId,
        isDeleted: 0,
      },
    });
  } catch (err) {
    throw new BallotError({ id: 'HAVE_POLL_ACCESS', message: err });
  }
};

export const getAdjacentPollByPollId = async (pollId, next = true) => {
  const ERROR_ID = 'GET_ADJACENT_POLL_BY_POLL_ID';
  try {
    const poll = await Poll.findOne({
      where: {
        id: pollId,
      },
      raw: true,
    });

    if (!poll || !poll.userId) {
      throw new BallotError({
        id: ERROR_ID,
        message: 'Poll not found',
        statusCode: 404,
      });
    }

    const polls = await Poll.findAll({
      where: {
        isDeleted: 0,
        userId: poll.userId,
      },
      include: [
        {
          model: PollSettings,
          where: {
            product: {
              [Op.in]: ['engage', 'pollGroup'],
            },
          },
        },
      ],
      attributes: ['id', 'pollGroupId', 'position'],
      order: [['position', 'ASC']],
      raw: true,
    });

    if (!polls || !polls.length) return null;

    const engagements = [];
    const seenPollGroups = new Set();

    polls.forEach((item) => {
      if (item.pollGroupId) {
        if (seenPollGroups.has(item.pollGroupId)) return;
        seenPollGroups.add(item.pollGroupId);
      }
      engagements.push({
        id: item.id,
        pollGroupId: item.pollGroupId,
      });
    });

    if (!engagements.length) return null;

    const currentIndex = poll.pollGroupId
      ? engagements.findIndex((item) => item.pollGroupId === poll.pollGroupId)
      : engagements.findIndex((item) => item.id === poll.id);

    if (currentIndex === -1) return null;

    const targetIndex = next ? currentIndex + 1 : currentIndex - 1;
    if (targetIndex < 0 || targetIndex >= engagements.length) return null;

    return engagements[targetIndex].id;
  } catch (err) {
    throw new BallotError({ id: ERROR_ID, message: err });
  }
};

export const getAdjacentPollByPollGroupId = async ({ pollId, pollGroupId, next = true }) => {
  const ERROR_ID = 'GET_ADJACENT_POLL_BY_POLL_GROUP_ID';
  try {
    const currentPoll = await Poll.findOne({
      where: {
        id: +pollId,
        pollGroupId,
        isDeleted: 0,
      },
      attributes: ['id', 'userId', 'pollGroupId'],
      raw: true,
    });

    if (!currentPoll || !currentPoll.userId) return null;

    const groupPolls = await Poll.findAll({
      where: {
        userId: currentPoll.userId,
        pollGroupId,
        isDeleted: 0,
      },
      attributes: ['id', 'position'],
      order: [['position', 'ASC'], ['id', 'ASC']],
      raw: true,
    });

    const currentIndex = groupPolls.findIndex((item) => item.id === currentPoll.id);
    if (currentIndex === -1) return null;

    const targetIndex = next ? currentIndex + 1 : currentIndex - 1;
    if (targetIndex < 0 || targetIndex >= groupPolls.length) return null;

    return groupPolls[targetIndex].id;
  } catch (err) {
    throw new BallotError({ id: ERROR_ID, message: err });
  }
};

export const getPollGroupQuestionsByPollId = async (pollId) => {
  try {
    const poll = await Poll.findOne({
      where: { id: pollId, isDeleted: 0 },
      attributes: ['pollGroupId'],
      raw: true,
    });

    if (!poll || !poll.pollGroupId) return null;

    const questions = await Poll.findAll({
      where: {
        pollGroupId: poll.pollGroupId,
        isDeleted: 0,
      },
      attributes: ['id', 'type', 'position'],
      include: [{
        model: PollQuestion,
        attributes: ['question'],
      }],
      order: [['position', 'ASC']],
    });

    return {
      pollGroupId: poll.pollGroupId,
      questions: questions.map((q) => ({
        id: q.id,
        question: q.poll_questions && q.poll_questions[0] ? q.poll_questions[0].question : '',
        type: q.type,
        position: q.position,
      })),
    };
  } catch (err) {
    throw new BallotError({ id: 'GET_POLL_GROUP_QUESTIONS', message: err });
  }
};

export const canBeActivated = async (pollId, user) => {
  try {
    const poll = await byIdAndUserId(pollId, user.id);
    if (!poll)
      return {
        canActivate: false,
        poll: null,
        nextRoute: false,
      };

    const nextRoute = poll.isActive;
    const canActivate = !(user.planId === 8 && poll.poll_setting.smsEnabled);

    return {
      canActivate,
      poll,
      nextRoute,
    };
  } catch (err) {
    throw new BallotError({ id: 'CAN_BE_ACTIVATED', message: err });
  }
};

/**
 * Get user polls with poll settings by userId
 * @param {Number} userId
 * @param {String} startDate
 * @param {Boolean} minimal - If true, returns minimal fields for optimization
 * @returns {Promise<Poll[]>}
 */
export const getUserPolls = async (userId, startDate, minimal = false) => {
  try {
    const where = {
      userId: +userId,
      isDeleted: false,
    };

    if (startDate) {
      where.createdAt = {
        [Op.gt]: startDate,
      };
    }

    const queryOptions = minimal
      ? {
          attributes: ['id', 'type', 'createdAt'],
          include: [
            {
              model: PollSettings,
              attributes: ['id'],
            },
          ],
        }
      : {
          include: [PollSettings, { model: PollQuestion, include: PollOption }],
        };

    return await Poll.findAll({
      where,
      ...queryOptions,
      order: [['createdAt', 'DESC']],
    });
  } catch (err) {
    throw new BallotError({
      message: err,
      id: 'GET_USER_POLLS',
      statusCode: 500,
    });
  }
};

export const getVotersDataByPollIdsAndStartTimeInBatches = async (
  pollIds,
  startTime
) => {
  try {
    const BATCH_SIZE = 25;
    const items = [];

    // Process pollIds in batches
    for (let i = 0; i < pollIds.length; i += BATCH_SIZE) {
      const batchPollIds = pollIds.slice(i, i + BATCH_SIZE);

      const batchResults = await PollVoter.findAll({
        where: {
          pollId: {
            [Op.in]: batchPollIds,
          },
          dateTime: {
            [Op.gte]: new Date(startTime),
          },
          source: {
            [Op.ne]: 'TW',
          },
        },
      });

      // Convert to plain objects to match DynamoDB format
      items.push(...batchResults.map((item) => item.get({ plain: true })));
    }

    console.log('Final results:', {
      totalItemsReturned: items.length,
    });

    return items;
  } catch (err) {
    console.error('Error in query:', err);
    throw new BallotError({ id: 'BATCH_GET_VOTERS_DATA', message: err });
  }
};
