import Poll from '../../models/poll';
import PollSetting from '../../models/poll_settings';
import ddb from '../../modules/DDBConnection';
import BallotError from '../../lib/errors/BallotError';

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

 /**
  * @typedef {'orange'|'party'|'spectrum'|'custom'} StayTunedTemplate
  */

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
  */

 export const DEFAULT_STAY_TUNED_TEMPLATE_NAME = 'spectrum';

export const getActivePollIdByUserId = async (userId) => {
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
    throw new BallotError({
      message: e,
      id: 'GET_ACTIVE_POLL_ID_BY_USER_ID',
      statusCode: 400
    });
  }
};

/**
 * Get user polls with poll settings by userId
 * @param {Number} userId
 * @returns {Promise<Poll[]>}
 */
export const getUserPolls = async (userId) => {
  try {
    return await Poll.findAll({
      where: { userId: +userId },
      include: [PollSetting],
      raw: true,
      nest: true
    });
  } catch (err) {
    throw new BallotError({
      message: err,
      id: 'GET_USER_POLLS',
      statusCode: 500
    });
  }
};

/**
 * Update stay tuned templates for list of poll_settings ids in mysql
 * @param params
 * @param {number[]} params.ids poll_settings ids
 * @param {StayTunedTemplate} params.stayTunedTemplate 
 * @param {string} params.stayTunedBackground
 * @returns {Promise}
 */
const updateStayTunedTemplatesInRDS = async ({
  ids,
  stayTunedTemplate = DEFAULT_STAY_TUNED_TEMPLATE_NAME,
  stayTunedBackground = 'none'
}) => {
  try {
    if (!ids || !ids.length) return Promise.resolve([]);

    return await PollSetting.update({
      stayTunedTemplate,
      stayTunedBackground
    }, {
      where: {
        id: ids
      }
    });
  } catch (err) {
    throw new BallotError({
      message: err,
      id: 'UPDATE_STAY_TEMPLATES_SQL',
      statusCode: 500
    });
  }
};

/**
 * Update stay tuned templates for list of poll_settings ids in dynamodb
 * @param params
 * @param {number} params.id poll id
 * @param {StayTunedTemplate} params.stayTunedTemplate 
 * @param {string} params.stayTunedBackground
 * @returns {Promise}
 */
const updateStayTunedTemplateByIdInDDB = async ({
  id,
  stayTunedTemplate = DEFAULT_STAY_TUNED_TEMPLATE_NAME,
  stayTunedBackground = 'none'
}) => {
  try {
    return await ddb.update({
      TableName: 'web-poll',
      Key: {
        pollId: +id
      },
      UpdateExpression: 'set stayTunedTemplate = :stayTunedTemplate, stayTunedBackground = :stayTunedBackground',
      ExpressionAttributeValues: {
        ':stayTunedTemplate': stayTunedTemplate,
        ':stayTunedBackground': stayTunedBackground
      },
      ReturnValues: 'ALL_NEW'
    }).promise();
  } catch (err) {
    throw new BallotError({
      message: err,
      id: 'UPDATE_STAY_TEMPLATES_BY_ID_DYNAMODB',
      statusCode: 500
    });
  }
};

/**
 * Update stay tuned templates for list of poll_settings ids in mysql
 * @param params
 * @param {number[]} params.ids list of poll ids
 * @param {StayTunedTemplate} params.stayTunedTemplate 
 * @param {string} params.stayTunedBackground
 * @returns {Promise}
 */
const updateStayTunedTemplatesInDDB = ({
  ids,
  stayTunedTemplate = DEFAULT_STAY_TUNED_TEMPLATE_NAME,
  stayTunedBackground = 'none'
}) => Promise.all(ids.map((id) => updateStayTunedTemplateByIdInDDB({ id, stayTunedTemplate, stayTunedBackground })));

/**
 * @param params
 * @param {Poll[]} params.polls 
 * @param {StayTunedTemplate} params.stayTunedTemplate 
 * @param {string} params.stayTunedBackground
 * @returns {Promise}
 */
export const updateStayTunedTemplates = ({
  polls,
  stayTunedTemplate = DEFAULT_STAY_TUNED_TEMPLATE_NAME,
  stayTunedBackground = 'none'
}) => {
  const pollIds = polls.map(({ id }) => id);
  const pollSettingIds = polls.map((poll) => poll.poll_setting.id);

  return Promise.all([
    updateStayTunedTemplatesInRDS({ ids: pollSettingIds, stayTunedTemplate, stayTunedBackground }),
    updateStayTunedTemplatesInDDB({ ids: pollIds, stayTunedTemplate, stayTunedBackground })
  ]);
};

/**
 * Get poll by userId and pollId
 * @param {number} userId 
 * @param {number} pollId
 * @returns {Promise<Poll>}
 */
export const getUserPollById = async (userId, pollId) => {
  try {
    return await Poll.findOne({
      where: {
        id: +pollId,
        userId: +userId
      },
      include: [PollSetting],
      raw: true,
      nest: true
    });
  } catch (err) {
    throw new BallotError({
      message: err,
      id: 'GET_USER_POLL_BY_ID',
      statusCode: 500
    });
  }
};