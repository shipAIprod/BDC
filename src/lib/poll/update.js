import sequelize, { Op } from 'sequelize';

import * as get from './get';
import * as webPollLib from '../webPoll';
import Poll from '../../models/poll';
import PollSettings from '../../models/poll_settings';
import PollQuestion from '../../models/poll_question';
import PollOption from '../../models/poll_option';
import BallotError from '../errors/BallotError';
import updatePoll from './DB/updatePoll';
import * as create from './create';
import * as remove from './remove';
import controls from '../../controllers/gamification';
import { notifyClients, removePollId } from './DB/removePoll';
import Cache from '../../helpers/cache';

const DEFAULT_STAY_TUNED_TEMPLATE_NAME = 'spectrum';

export const updateByKeyValues = async (pollId, userId, keys = [], values = []) => {
  const ERROR_ID = 'UPDATE_BY_KEY_VALUES';
  try {
    if (
      !pollId ||
      !userId ||
      !keys ||
      !keys.length ||
      !values ||
      !values.length ||
      keys.length !== values.length
    ) {
      throw new BallotError({
        id: ERROR_ID,
        message: 'Missing required params',
        statusCode: 400,
      });
    }

    const data = {};
    for (let i = 0; i < keys.length; i++) {
      data[keys[i]] = values[i];
    }

    return await Poll.update(data, {
      where: {
        id: +pollId,
        userId: +userId,
      },
    });
  } catch (err) {
    if (err instanceof BallotError) throw err;
    throw new BallotError({ id: ERROR_ID, message: err });
  }
};

export const pollSettingByPollId = async (pollId, data) => {
  try {
    return await PollSettings.update(data, { where: { pollId: +pollId } });
  } catch (err) {
    throw new BallotError({ id: 'UPDATE_POLL_SETTING', message: err });
  }
};

export const pollPositions = async (userId) => {
  try {
    return await Poll.update(
      {
        position: sequelize.literal('position + 1'),
      },
      {
        where: {
          userId,
          isDeleted: false,
          position: {
            [sequelize.Op.ne]: null,
          },
        },
        fields: ['position'],
        silent: true,
      },
    );
  } catch (err) {
    throw new BallotError({ id: 'UPDATE_POLL_POSITIONS', message: err });
  }
};

export const correctOptionId = async (data) => {
  if (data.correctOrder) {
    data.WEB.showCorrectOption = true;
    return;
  }
  if (!data.WEB.correctOptionId || data.WEB.correctOptionId === 'none') {
    data.WEB.showCorrectOption = false;
    data.WEB.correctOptionId = null;
    return;
  }

  const options = await get.optionsByQuestionId(data.questionId);

  let setOptionId = false;
  data.WEB.correctOptionId =
    typeof data.WEB.correctOptionId === 'string'
      ? data.WEB.correctOptionId.trim()
      : data.WEB.correctOptionId;

  options.forEach((option) => {
    if (!setOptionId && option.optionText === data.WEB.correctOptionId) {
      data.WEB.correctOptionId = option.id;
      setOptionId = true;
    }
  });
};

export const pollType = async (pollId, userId, pollType) =>
  updateByKeyValues(pollId, userId, ['type'], [pollType]);

export const pollLabel = async (pollId, userId, label) =>
  updateByKeyValues(pollId, userId, ['label'], [label]);

export const pollWhitelistId = async (pollId, userId, whitelistId) =>
  updateByKeyValues(pollId, userId, ['whitelistId'], [whitelistId]);

export const pollTemplateOrigin = async (pollId, userId, engagementTemplateId) =>
  updateByKeyValues(pollId, userId, ['engagementTemplateId'], [engagementTemplateId || null]);

export const pollBranding = async (pollId, userId, brandingData) => {
  const { brandingName, brandingImage, brandingLink, logo } = brandingData;
  const keys = [];
  const values = [];

  if (brandingName !== undefined) {
    keys.push('brandingName');
    values.push(brandingName);
  }
  if (brandingImage !== undefined) {
    keys.push('brandingImage');
    values.push(brandingImage);
  }
  if (brandingLink !== undefined) {
    keys.push('brandingLink');
    values.push(brandingLink);
  }
  if (logo !== undefined) {
    keys.push('logo');
    values.push(logo);
  }

  if (keys.length > 0) {
    return updateByKeyValues(pollId, userId, keys, values);
  }
  return null;
};

export const pollQuestion = async (questionId, question, description) => {
  try {
    return await PollQuestion.update({ question, description }, { where: { id: questionId } });
  } catch (err) {
    throw new BallotError({ id: 'UPDATE_QUESTION', message: err });
  }
};

export const pollSettings = async (pollId, data, userId) => {
  try {
    const {
      textReply,
      anonymousVoting,
      profanityFilterEnabled,
      voteLimit,
      voteLimitPeriod,
      scheduled,
      scheduledStart,
      scheduledStop,
      keywordsEnabled,
      sources,
      TW,
      FB,
      WEB = {},
      whitelistId,
      authenticationMethods,
      optInText,
      isOptInEnabled,
      badgeImage,
      randomize,
      correctOrder,
      restrictedValidationEnabled,
      restrictedValidationCount,
    } = data;

    const WEBStoryLinkText =
      WEB.nextType === 'storyLink' && WEB.storyLinkURL && !WEB.storyLinkText && WEB.resultsEnabled
        ? 'Continue'
        : WEB.storyLinkText;

    const pollSettings = await PollSettings.update(
      {
        pollId,
        anonymousVoting,
        profanityFilterEnabled,
        generalLimit: voteLimit,
        generalLimitPeriod: voteLimitPeriod,
        textReply,
        WEBVotingEnabled: !!sources.WEB,
        WEBTemplateName: WEB.selectedTemplate,
        WEBBackgroundURI: WEB.selectedBackground,
        fontId: WEB.fontId,
        WEBIsHorizontal: WEB.isHorizontal,
        WEBMultiSelect: WEB.multiSelect,
        fontProvider: WEB.fontProvider,
        WEBWidgetVoting: WEB.widgetVoting,
        WEBStoryLinkURL: WEB.storyLinkURL,
        WEBStoryLinkText,
        WEBStoryLinkImage: WEB.storyLinkImage,
        WEBAnswerFeedbackEnabled: WEB.answerFeedbackEnabled || false,
        WEBCorrectAnswerFeedback: WEB.correctAnswerFeedback || null,
        WEBIncorrectAnswerFeedback: WEB.incorrectAnswerFeedback || null,
        WEBAnswerFeedbackURL: WEB.answerFeedbackURL || null,
        WEBAnswerFeedbackURLLabel: WEB.answerFeedbackURLLabel || null,
        WEBNextLinkButtonTitle: WEB.nextLinkButtonTitle,
        WEBHeaderImageURI: WEB.selectedHeaderImage,
        WEBHeaderVideoURL: WEB.selectedHeaderVideo || null,
        WEBHeaderMediaType: WEB.headerMediaType || 'image',
        WEBNextPollId: WEB.nextPollId,
        WEBNextType: WEB.nextType,
        WEBResultsEnabled: WEB.resultsEnabled,
        WEBShowCorrectOption: Boolean(WEB.showCorrectOption),
        WEBCanSkip: WEB.canSkip,
        WEBTimeLimit: WEB.timeLimit || -1,
        WEBCorrectOptionId: WEB.correctOptionId,
        WEBCorrectAnswerText: WEB.correctAnswerText,
        WEBCorrectOptionPoints: WEB.correctOptionPoints,
        WEBResultPageText: WEB.resultPageText,
        WEBOnPollClosing: WEB.onPollClosing,
        stayTunedTemplate: WEB.stayTunedTemplate,
        stayTunedBackground: WEB.stayTunedBackground,
        cornerStyle: WEB.cornerStyle,
        WEBCallToActionText: WEB.callToActionText,
        WEBCallToActionSelectedBackground: WEB.callToActionSelectedBackground,
        questionTextColor: WEB.questionTextColor,
        answerBackgroundColor: WEB.answerBackgroundColor,
        answerBorderColor: WEB.answerBorderColor,
        answerTextColor: WEB.answerTextColor,
        hoverAnswerBackgroundColor: WEB.hoverAnswerBackgroundColor,
        hoverAnswerTextColor: WEB.hoverAnswerTextColor,
        scheduled,
        scheduledStart: scheduledStart ? new Date(scheduledStart).getTime() : null,
        scheduledStop: scheduledStop ? new Date(scheduledStop).getTime() : null,
        TWText: TW && TW.TWText,
        TWImage: TW && TW.TWImage,
        TWPollType: TW && TW.TWPollType,
        TWPostId: TW && TW.TWPostId,
        facebookEnabled: !!sources.FB,
        fbPollingType: FB && FB.type,
        fbPage: FB && FB.page,
        fbPostId: FB && FB.postId,
        keywordsEnabled,
        whitelistId,
        authenticationEmail: (authenticationMethods || {}).email,
        authenticationPasswordFree: (authenticationMethods || {}).passwordFree,
        authenticationFacebook: (authenticationMethods || {}).facebook,
        authenticationGoogle: (authenticationMethods || {}).google,
        authenticationMicrosoft: (authenticationMethods || {}).microsoft,
        optInText,
        isOptInEnabled,
        badgeImage,
        randomize,
        correctOrder,
        restrictedValidationEnabled,
        restrictedValidationCount,
      },
      { where: { pollId } },
    );
    return pollSettings;
  } catch (err) {
    throw new BallotError({ id: 'UPDATE_POLL_SETTINGS', message: err });
  }
};

export const stop = async (pollId, userId) => {
  await updateByKeyValues(pollId, userId, ['isActive', 'stopDate'], [false, sequelize.fn('NOW')]);
  const poll = await get.byIdAndUserId(pollId, userId);

  if (poll.poll_setting.scheduled) {
    await pollSettingByPollId(pollId, { scheduled: false });
  }

  await removePollId(poll.id);
  await notifyClients(userId, poll.id, false);

  if (poll.poll_setting.WEBVotingEnabled) {  // if web voting is enabled, stop it
    await webPollLib.stopPoll(pollId);
  }
  await Cache.invalidatePollByPhoneCache(poll.phoneNumber);
};

export const activate = async (poll, user) => {
  await updateByKeyValues(poll.id, user.id, ['isActive'], [true]);
  await create.insertDataIntoDDB({
    poll: poll,
    userData: user,
    makePollActive: true,
    isNew: false,
  });
};

export const positionsOnPollDeletion = async (pollId, userId) => {
  const ERROR_ID = 'POSITIONS_ON_POLL_DELETION';
  try {
    const pollData = await Poll.findOne({
      where: {
        id: +pollId,
      },
    });

    if (!pollData || !pollData.position) {
      throw new BallotError({
        id: ERROR_ID,
        message: 'Not found',
        statusCode: 404,
      });
    }

    return await Poll.update(
      {
        position: sequelize.literal('position - 1'),
      },
      {
        where: {
          position: {
            [Op.gt]: pollData.position,
          },
          userId: +userId,
          isDeleted: false,
        },
        fields: ['position'],
        silent: true,
      },
    );
  } catch (err) {
    if (err instanceof BallotError) throw err;
    throw new BallotError({ id: ERROR_ID, message: err });
  }
};

export const pollPositionByValue = async (pollId, userId, position) => {
  try {
    return await Poll.update({ position }, { where: { id: pollId, userId } });
  } catch (err) {
    throw new BallotError({ id: 'POLL_POSITION_BY_VALUE', message: err });
  }
};

export const pollPosition = async ({ userId, pollId, oldPosition, newPosition }) => {
  try {
    if (oldPosition === newPosition) return;

    const positionChange =
      oldPosition < newPosition
        ? sequelize.literal('position - 1')
        : sequelize.literal('position + 1');
    const positionQuery =
      oldPosition < newPosition
        ? { [Op.gt]: oldPosition, [Op.lte]: newPosition }
        : { [Op.gte]: newPosition, [Op.lt]: oldPosition };

    await Poll.update(
      {
        position: positionChange,
      },
      {
        where: {
          userId,
          position: positionQuery,
        },
        include: [
          {
            model: PollSettings,
            where: {
              product: 'engage',
            },
          },
        ],
        fields: ['position'],
        silent: true,
      },
    );

    await Poll.update(
      {
        position: newPosition,
      },
      {
        where: {
          userId,
          id: pollId,
        },
        include: [
          {
            model: PollSettings,
            where: {
              product: 'engage',
            },
          },
        ],
        fields: ['position'],
        silent: true,
      },
    );
  } catch (err) {
    throw new BallotError({ id: 'POLL_POSITION', message: err });
  }
};

const updateTextReplyDDB = async ({ pollId, textReply }) => {
  return await updatePoll.textReply(pollId, textReply);
};

const updateTextReplyRDS = async ({ pollId, textReply }) => {
  return await PollSettings.update(
    {
      textReply,
    },
    {
      where: {
        pollId,
      },
    },
  );
};

export const assignPresentationBackground = async ({ assetPath, pollId }) => {
  try {
    await PollSettings.update(
      {
        presentationBackground: assetPath || null,
      },
      {
        where: {
          pollId,
        },
      },
    );
  } catch (e) {
    throw new BallotError({
      message: e,
      id: 'ASSIGN_POLL_BACKGROUND',
      statusCode: 500,
    });
  }
};

export const updateTextReply = async ({ pollId, textReply }) => {
  await updateTextReplyDDB({ pollId, textReply });
  await updateTextReplyRDS({ pollId, textReply });
};

export const setProperty = async ({ propertyName, value, pollId }) => {
  try {
    const params = {};
    params[propertyName] = value;
    await PollSettings.update(params, {
      where: {
        pollId,
      },
    });
  } catch (e) {
    throw new BallotError({
      message: e,
      id: 'SET_POLL_PROPERTY',
      statusCode: 500,
    });
  }
};

export const updateOptions = async ({ questionId, options: dataOptions, deletedOptions = [] }) => {
  const replaceOptions = async (dataOptions) => {
    const options = await PollOption.findAll({
      where: {
        questionId,
      },
    });

    const optionsToUpdate = dataOptions.map((incoming, key) => {
      const incomingId = incoming && incoming.id;
      const optionFromDB = incomingId
        ? options.find(option => Number(option.id) === Number(incomingId))
        : options[key];
      if (!optionFromDB) {
        return null;
      }
      return PollOption.update(
        {
          optionText: incoming.text,
          optionImage: incoming.optionImage || null,
          optionImageId: incoming.optionImageId || null,
          TWHashtag: incoming.TWHashtag,
          nextLink: incoming.nextLink,
          nextLinkType: incoming.nextLinkType,
          order: incoming.order != null ? incoming.order : (key + 1),
          correctRank: incoming.correctRank != null ? incoming.correctRank : null,
        },
        {
          where: {
            id: optionFromDB.id,
          },
        },
      );
    });

    return Promise.all(optionsToUpdate.filter(Boolean));
  };

  const addOptions = async (questionId, options, existingOptions) => {
    const optionsToAdd = [...options];
    const optionsToUpdate = optionsToAdd.splice(0, existingOptions.length);
    await replaceOptions(optionsToUpdate);
    await create.bulkInsertOptions({
      options: optionsToAdd,
      questionId,
    });
  };

  const removeOptions = async (questionId, deletedOptions, dataOptions) => {
    const optionIds = deletedOptions.map(({ id }) => id);

    await remove.removePollOptions(questionId, optionIds);
    await replaceOptions(dataOptions);
  };

  const options = await PollOption.findAll({ where: { questionId } });

  if (dataOptions.length > options.length) {
    await addOptions(questionId, dataOptions, options);
  } else if (dataOptions.length < options.length) {
    await removeOptions(questionId, deletedOptions, dataOptions);
  } else {
    await replaceOptions(dataOptions);
  }
};

export const activatePoll = async (user, pollToActivate) => {
  const poll = await get.active(user.id);

  if (poll) {
    await updateByKeyValues(poll.id, user.id, ['isActive'], [false]);
    await pollSettingByPollId(poll.id, { scheduled: false });
    await removePollId(poll.id);
    await notifyClients(user.id, poll.id, false);
    poll.poll_setting.WEBVotingEnabled && await webPollLib.stopPoll(poll.id);
  }

  await updateByKeyValues(pollToActivate.id, user.id, ['isActive'], [true]);
  await create.insertDataIntoDDB({
    poll: pollToActivate,
    userData: user,
    makePollActive: true,
    isNew: false,
  });
  if (poll) await Cache.invalidatePollByPhoneCache(poll.phoneNumber);
  await Cache.invalidatePollByPhoneCache(pollToActivate.phoneNumber);

  return poll ? poll.id : null;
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
  stayTunedBackground = 'none',
}) => {
  try {
    if (!ids || !ids.length) return Promise.resolve([]);

    return await PollSettings.update(
      {
        stayTunedTemplate,
        stayTunedBackground,
      },
      {
        where: {
          id: ids,
        },
      },
    );
  } catch (err) {
    throw new BallotError({
      message: err,
      id: 'UPDATE_STAY_TEMPLATES_SQL',
      statusCode: 500,
    });
  }
};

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
  stayTunedBackground = 'none',
}) => {
  const pollIds = polls.map(({ id }) => id);
  const pollSettingIds = polls.map((poll) => poll.poll_setting.id);

  return Promise.all([
    updateStayTunedTemplatesInRDS({
      ids: pollSettingIds,
      stayTunedTemplate,
      stayTunedBackground,
    }),
    updatePoll.updateStayTunedTemplatesInDDB({
      ids: pollIds,
      stayTunedTemplate,
      stayTunedBackground,
    }),
  ]);
};

export const incrementRevision = async (pollId) => {
  try {
    return await Poll.increment('revision', {
      where: {
        id: +pollId,
      },
    });
  } catch (err) {
    throw new BallotError({
      message: err,
      id: 'INCREMENT_REVISION',
      statusCode: 500,
    });
  }
};
