import { Op } from 'sequelize';
import { get } from 'lodash';
import moment from 'moment';

import User from '../../models/user';
import Poll from '../../models/poll';
import PollQuestion from '../../models/poll_question';
import PollOption from '../../models/poll_option';
import PollSettings from '../../models/poll_settings';
import Template from '../../models/template';;
import BallotError from '../errors/BallotError';
import ddb from '../../modules/DDBConnection';
import { getMonthsToFilter } from '../utils/dateFilters';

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
          isActive: true
        },
      },
      where: {
        accountName
      }
    });

    if (!user || !user.polls || !user.polls.length) return null;

    return user.polls[0].id;
  } catch (err) {
    throw new BallotError({ id: 'GET_ACTIVE_POLL_ID', message: err });
  }
};

export const activePollIdByUserId = async (userId) => {
  try {
    const { Items: [ activePollIds ] }  = await ddb.query({
      TableName: 'active-poll-ids',
      KeyConditionExpression: 'userId = :userId',
      IndexName: 'user-id',
      ExpressionAttributeValues: {
        ':userId': userId
      }
    }).promise();
    return activePollIds;
  } catch (e) {
    throw new BallotError({ message: e, id: 'GET_ACTIVE_POLL_ID_BY_USER_ID' });
  }
};

const getLastActivePoll = async (accountName) => {
  try {
    const user = await User.findOne({ where: { accountName } });
    if (!user || !user.id) return null;

    const [poll] = await Poll.findAll({
      order: [
        ['stopDate', 'DESC']
      ],
      limit: 1,
      where: { isActive: false, userId: user.id, isDeleted: false },
      include: [
        { model: PollQuestion, include: PollOption },
        PollSettings
      ]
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
      include: [{
        model: Poll,
        where: { isActive: true, isDeleted: false },
        include: [
          { model: PollQuestion, include: PollOption },
          PollSettings
        ],
      }]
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
      userId
    },
    attributes: ['logo']
  })
  .then((user) => user.logo);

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
        isDeleted: 0
      },
      include: [
        {
          model: PollQuestion,
          include: PollOption
        },
        PollSettings
      ]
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
        isDeleted: false
      },
      include: [
        {
          model: PollQuestion,
          include: PollOption
        },
        PollSettings
      ]
    });

    if (!pollData) throw new BallotError({
      id: 'POLL_BY_ID_AND_USER_ID',
      message: 'Poll not found',
      statusCode: 404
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
      title: poll.poll_setting.WEBTemplateName || 'nextGen'
    },
    attributes: ['class']
  }).then((template) => template.class);

export const active = async (userId) => {
  try {
    const poll = await Poll.findOne({
      where: { isActive: true, userId: +userId },
      include: [
        { model: PollQuestion, include: PollOption },
        PollSettings
      ]
    });
    return poll ? poll.toJSON() : null;
  } catch (err) {
    throw new BallotError({ id: 'GET_ACTIVE', message: err });
  }
};

export const latestPollByUserId = async (userId) => {
  try {
    return await Poll.findOne({
      where: {
        userId,
        isDeleted: 0
      },
      include: [PollSettings],
      order: [
        ['createdAt', 'DESC']
      ]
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
        isDeleted: false
      },
      order: [
        ['position', 'ASC']
      ],
      include: [
        {
          model: PollQuestion,
          include: PollOption,
        },
        { model: PollSettings }
      ]
    }).map(el => el.get({ plain: true }));
  } catch (err) {
    throw new BallotError({ id: 'GET_MINIMAL_POLL_LIST', message: err });
  }
};

const getVotePercentages = async (pollId) => {
  try {
    const params = {
      TableName: 'analytics-option-source',
      Key: {
        pollId
      }
    };

    return await ddb.get(params).promise();
  } catch (err) {
    throw new BallotError({ id: 'GET_VOTE_PERCENTAGES', message: err });
  }
};

const batchGetVotePercentages = async (pollIds) => {
  try {
    // DynamoDB allows up to 100 items in a BatchGet
    const BATCH_SIZE = 100;
    const results = {};

    // Split pollIds into chunks of BATCH_SIZE
    for (let i = 0; i < pollIds.length; i += BATCH_SIZE) {
      const batch = pollIds.slice(i, i + BATCH_SIZE);
      const params = {
        RequestItems: {
          'analytics-option-source': {
            Keys: batch.map((id) => ({ pollId: id }))
          }
        }
      };

      const response = await ddb.batchGet(params).promise();

      // Process responses
      response.Responses['analytics-option-source'].forEach((item) => {
        results[item.pollId] = item.Overall || {};
      });
    }

    return results;
  } catch (err) {
    throw new BallotError({ id: 'BATCH_GET_VOTE_PERCENTAGES', message: err });
  }
};

export const paginatedList = async ({ userId, product, page, limit, filter, question }) => {
  try {
    const offset = page && parseInt(page) && parseInt(page) - 1 || 0;
    limit = limit && parseInt(limit) || 10;
    const pollSettingsWhere = {
      id: { [Op.gt]: 0 },
      product
    };
    if (filter) {
      const allowedFilterValues = ['facebookEnabled', 'twitterEnabled', 'WEBVotingEnabled', 'smsEnabled', 'scheduled'];
      for (let i = 0; i < filter.length; i++) {
        if (allowedFilterValues.includes(filter[i])) {
          pollSettingsWhere[filter[i]] = 1;
        }
      }
    }

    const polls = await Poll.findAll({
      where: {
        userId,
        isDeleted: false
      },
      order: [
        ['position', 'ASC']
      ],
      limit,
      offset: offset * limit,
      include: [
        {
          model: PollQuestion,
          where: {
            question: question ? {
              [Op.like]: `%${question}%`
            } : {
              [Op.ne]: null
            }
          },
          include: PollOption
        },
        {
          model: PollSettings,
          include: [{
            model: Poll,
            include: {
              model: PollQuestion,
              attributes: ['question']
            },
            attributes: ['id']
          }],
          where: pollSettingsWhere
        },
      ]
    });

    if (!polls.length) return [];

    // Get all poll IDs
    const pollIds = polls.map((poll) => poll.id);

    // Batch fetch percentages for all polls at once
    const percentages = await batchGetVotePercentages(pollIds);

    // Attach vote counts to polls
    polls.forEach((poll, index) => {
      const percentage = percentages[poll.id] || {};
      polls[index].dataValues.voteCount = Object.keys(percentage).reduce((sum, key) =>
        percentage.hasOwnProperty(key) ? sum + percentage[key] : sum,
        0
      );
    });

    return polls;
  } catch (err) {
    throw new BallotError({ id: 'GET_PAGINATED_LIST', message: err });
  }
};

export const publicList = async ({ lowerLimit, upperLimit }) => {
  try {
    return await User.findAll({
      attributes: ['userId'],
      where: {
        planId: 1
      },
        /*
          duplicating: false is required due to a known bug
          https://github.com/sequelize/sequelize/issues/3007
          https://github.com/sequelize/sequelize/issues/6073
        */
      offset: lowerLimit,
      limit: upperLimit - lowerLimit,
      include: [{
        model: Poll,
        attributes: ['id', 'userId', 'isDeleted'],
        where: {
          isDeleted: false
        },
        duplicating: false,
        order: [
            ['id', 'DESC']
        ],
        include: [{
          model: PollQuestion,
          duplicating: false,
          attributes: ['pollId', 'question']
        }]
      }]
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
        planId: 1
      },
      include: [{
        model: Poll,
        attributes: ['id', 'userId', 'isDeleted'],
        where: {
          isDeleted: false
        }
      }]
    });

    return res.count;
  } catch (err) {
    throw new BallotError({ id: 'TOTAL_POLL_COUNT', message: err });
  }
};

export const latestPollQuestions = async (userId) => {
  try {
    return await PollQuestion.findAll({
      include: [{
        model: Poll,
        where: {
          userId,
          isDeleted: false
        },
        include: [{
          attributes: [ 'WEBVotingEnabled' ],
          model: PollSettings,
          where: {
            WEBVotingEnabled: true
          }
        }]
      }]
    });
  } catch (err) {
    throw new BallotError({ id: 'LATEST_POLL_QUESTIONS', message: err });
  }
};

export const pollAnalytics = async (pollId) => {
  try {
    const params = {
      Key: {
        pollId: +pollId
      },
      TableName: 'analytics-option-source'
    };
    const data = await ddb.get(params).promise();
    return data.Item;
  } catch (err) {
    throw new BallotError({ id: 'POLL_ANALYTICS', message: err });
  }
};

export const getVotersDataByPollIdAndStartTime = async (pollId, startTime = '2017-01-01') => {
  const params = {
    TableName: 'poll-voters',
    IndexName: 'pollId-index',
    KeyConditionExpression: 'pollId = :pollId',
    ExpressionAttributeValues: {
      ':pollId': +pollId,
    }
  };

  const minDate = moment(startTime).valueOf();

  const items = [];
  do {
    const { Items, LastEvaluatedKey } = await ddb.query(params).promise();
    const filteredItems = Items.filter((item) => item.dateTime && item.source !== 'TW' && moment(item.dateTime).valueOf() >= minDate);
    items.push(...filteredItems);
    params.ExclusiveStartKey = LastEvaluatedKey;
  } while (params.ExclusiveStartKey);

  return items;
};

export const getVotersDataByPollIdsAndStartTime = async (pollIds, startTime = '2017-01-01') => {
  const list = await Promise.all(pollIds.map((pollId) => getVotersDataByPollIdAndStartTime(pollId, startTime)));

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
    sourceData: countBySource
  };
};

export const pollVotesDataByStartTime = async (pollId, startTime = '2017-01-01') => {
  try {
    const params = {
      TableName: 'poll-voters',
      IndexName: 'pollId-index',
      KeyConditionExpression: 'pollId = :pollId',
      ExpressionAttributeValues: {
        ':pollId': +pollId,
      }
    };

    const items = [];
    do {
      const { Items, LastEvaluatedKey } = await ddb.query(params).promise();
      const filteredItems = Items.filter((item) => new Date(item.dateTime).getTime() > new Date(startTime).getTime());
      items.push(...filteredItems);
      params.ExclusiveStartKey = LastEvaluatedKey;
    } while (params.ExclusiveStartKey);

    const countBySubperiod = new Array(8).fill(0);
    const countBySource = { CMS: 0, FB: 0, SMS: 0, TW: 0, WEB: 0 };
    const subPeriod = (Date.now() - new Date(startTime).getTime()) / 8;
    items.forEach((item) => {
      const timeDiff = new Date(item.dateTime).getTime() - new Date(startTime).getTime();
      const index = Math.floor(timeDiff / subPeriod);
      if (index < 8) {
        countBySubperiod[index]++;
      }
      if (countBySource.hasOwnProperty(item.source)) {
        countBySource[item.source]++;
      }
    });

    return {
      total: items.length,
      graphData: countBySubperiod,
      sourceData: countBySource
    };
  } catch (err) {
    throw new BallotError({ id: 'POLL_VOTES_COUNT_BY_STARTTIME', message: err });
  }
};

export const pollOwner = async (pollId) => {
  try {
    const poll = await Poll.findOne({
      where: {
        id: +pollId,
        isDeleted: 0
      },
      attributes: ['userId']
    });

    return poll.userId;
  } catch (err) {
    throw new BallotError({ id: 'POLL_OWNER', message: err });
  }
};

export const getVotersByPollId = async (pollId, source) => {
  try {
    const res = await ddb.query({
      TableName: 'poll-voters',
      IndexName: 'pollId-index',
      KeyConditionExpression: 'pollId = :pollId and #s = :source',
      ExpressionAttributeNames: {
        '#s': 'source'
      },
      ExpressionAttributeValues: {
        ':pollId': +pollId,
        ':source': source
      },
    }).promise();
    return res.Items;
  } catch (err) {
    throw new BallotError({ id: 'VOTERS_BY_POLL_ID', message: err });
  }
};

export const getVoters = async (pollId) => {
  try {
    const res = await ddb.query({
      TableName: 'poll-voters',
      IndexName: 'pollId-index',
      KeyConditionExpression: 'pollId = :pollId',
      ExpressionAttributeValues: {
        ':pollId': +pollId,
      },
    }).promise();
    return res.Items;
  } catch (err) {
    throw new BallotError({ id: 'VOTERS_BY_POLL_ID', message: err });
  }
};

export const byPollByQuestionAndUserId = async (question, userId) => {
  try {
    return await Poll.findOne({
      where: {
        isDeleted: 0,
        userId
      },
      include: [{
        model: PollQuestion,
        where: {
          question
        }
      }]
    });
  } catch (err) {
    throw new BallotError({ id: 'BY_QUESTION_AND_USER_ID', message: err });
  }
};

export const optionsByQuestionId = async (questionId) => {
  try {
    return await PollOption.findAll({
      where: {
        questionId
      },
    });
  } catch (err) {
    throw new BallotError({ id: 'POLL_OPTIONS_BY_QUESTION_ID', message: err });
  }
};

export const pollTotalCount = async ({ userId, filter, question }) => {
  try {
    const pollSettingsWhere = {id: { [Op.gt]: 0 }};

    if (filter) {
      const allowedFilterValues = ['facebookEnabled', 'twitterEnabled', 'WEBVotingEnabled', 'smsEnabled', 'scheduled'];
      for (let i = 0; i < filter.length; i++) {
        if (allowedFilterValues.includes(filter[i])) {
          pollSettingsWhere[filter[i]] = 1;
        }
      }
    }

    return await Poll.count({
      where: {
        userId: +userId,
        isDeleted: false
      },
      include: [{
        model: PollSettings,
        where: pollSettingsWhere
      }, {
        model: PollQuestion,
        where: {
          question: question ? {
            [Op.like]: `%${question}%`
          } : {
            [Op.ne]: null
          }
        },
      }],
      order: [
        ['position', 'ASC']
      ],
    });
  } catch (err) {
    throw new BallotError({ id: 'POLL_TOTAL_COUNT', message: err });
  }
};

export const filterPollsByTextReply = (polls, {filter, replace}) => {
  const matchingSet = [];
  polls.forEach((poll) => {
    if (poll.poll_setting &&
       poll.poll_setting.textReply &&
       poll.poll_setting.textReply.toLowerCase().indexOf(filter.toLowerCase()) !== -1) {
      if (typeof replace === 'string') {
        poll.poll_setting.textReply = poll.poll_setting.textReply.replace(filter, replace);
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
        isDeleted: 0
      },
      include: [
        {
          model: PollQuestion,
          where: {
            question
          },
          include: PollOption
        }
      ]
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
          isDeleted: false
        },
        attributes: ['id', 'userId']
      },
      where: {
        userId
      }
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
        isDeleted: 0
      }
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
      }
    });

    if (!poll || !poll.userId || !poll.position) {
      throw new BallotError({
        id: ERROR_ID,
        message: 'Poll not found',
        statusCode: 404
      });
    }

    let queryCondition = {
      [Op.lt]: poll.position
    };
    const orderCondition = [
      ['position', 'DESC']
    ];

    if (next) {
      queryCondition = {
        [Op.gt]: poll.position
      };
      orderCondition[0][1] = 'ASC';
    }

    const pollData = await Poll.findOne({
      where: {
        position: queryCondition,
        isDeleted: 0,
        userId: poll.userId
      },
      include: [
        {
          model: PollSettings,
          where: {
            product: 'engage'
          }
        }],
      order: orderCondition
    });

    return pollData ? pollData.id : null;
  } catch (err) {
    throw new BallotError({ id: '', message: err });
  }
};

export const canBeActivated = async (pollId, user) => {
  try {
    const poll = await byIdAndUserId(pollId, user.id);
    if (!poll) return {
      canActivate: false,
      poll: null,
      nextRoute: false
    };

    const nextRoute = poll.isActive;
    const canActivate = !(user.planId === 8 && poll.poll_setting.smsEnabled);

    return {
      canActivate,
      poll,
      nextRoute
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
      isDeleted: false
    };

    if (startDate) {
      where.createdAt = {
        [Op.gt]: startDate,
      };
    }

    const queryOptions = minimal ? {
      attributes: ['id', 'type', 'createdAt'],
      include: [
        {
          model: PollSettings,
          attributes: ['id']
        }
      ]
    } : {
      include: [
        PollSettings,
        { model: PollQuestion, include: PollOption }
      ]
    };

    return await Poll.findAll({
      where,
      ...queryOptions,
      order: [['createdAt', 'DESC']]
    });

  } catch (err) {
    throw new BallotError({
      message: err,
      id: 'GET_USER_POLLS',
      statusCode: 500
    });
  }
};

export const getVotersDataByPollIdsAndStartTimeInBatches = async (pollIds, startTime) => {
  try {
    const BATCH_SIZE = 25;
    const items = [];
    const monthsToFilter = getMonthsToFilter(startTime);
    const minDate = moment(startTime).valueOf();
    const filterExp = monthsToFilter.map((_, i) => `contains(#dt, :date${i})`).join(' OR ');
    const expValues = monthsToFilter.reduce((acc, date, i) => ({ ...acc, [`:date${i}`]: date }), {});

    // Process pollIds in batches
    for (let i = 0; i < pollIds.length; i += BATCH_SIZE) {
      const batchPollIds = pollIds.slice(i, i + BATCH_SIZE);

      const batchQueries = batchPollIds.map((pollId) => {
        const params = {
          TableName: 'poll-voters',
          IndexName: 'pollId-index',
          KeyConditionExpression: 'pollId = :pollId',
          FilterExpression: filterExp,
          ExpressionAttributeNames: {
            '#dt': 'dateTime'
          },
          ExpressionAttributeValues: {
            ':pollId': +pollId,
            ...expValues
          }
        };
        return ddb.query(params).promise();
      });

      const results = await Promise.all(batchQueries);

      console.log('Batch results:', {
        batchSize: batchPollIds.length,
        resultsReceived: results.length,
        itemsPerResult: results.map((r) => r.Items.length)
      });

      results.forEach((result) => {
        const beforeFilter = result.Items.length;
        const filteredItems = result.Items.filter(
          (item) => item.dateTime &&
                 item.source !== 'TW' &&
                 moment(item.dateTime).valueOf() >= minDate
        );

        console.log('Memory filtering:', {
          beforeFilter,
          afterFilter: filteredItems.length,
          removed: beforeFilter - filteredItems.length
        });
        items.push(...filteredItems);
      });
    }

    console.log('Final results:', {
      totalItemsReturned: items.length
    });

    return items;
  } catch (err) {
    console.error('Error in query:', err);
    throw new BallotError({ id: 'BATCH_GET_VOTERS_DATA', message: err });
  }
};
