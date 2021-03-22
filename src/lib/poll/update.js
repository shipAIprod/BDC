import sequelize from 'sequelize';

import * as get from './get';
import * as webPollLib from '../webPoll';
import removePollDDB from '../../controllers/poll/DDB/removePoll';
import insertDataIntoDDB from '../../controllers/poll/DDB/insertPollIntoDDB';
import Poll from '../../models/poll';
import PollSettings from '../../models/poll_settings';
import PollQuestion from '../../models/poll_question';
import BallotError from '../errors/BallotError';

export const updateByKeyValues = async (pollId, userId, keys = [], values = []) => {
  const ERROR_ID = 'UPDATE_BY_KEY_VALUES';
  try {
    if (
      !pollId
      || !userId
      || !keys
      || !keys.length
      || !values
      || !values.length
      || keys.length !== values.length
    ) {
      throw new BallotError({
        id: ERROR_ID,
        message: 'Missing required params',
        statusCode: 400
      });
    }
  
    const poll = await get.byIdAndUserId(pollId, userId);
  
    if (!poll) {
      throw new BallotError({
        id: ERROR_ID,
        message: 'Poll not found',
        statusCode: 404
      });
    }
  
    const data = {};
    for (let i = 0; i < keys; i++) {
      data[keys[i]] = values[i];
    }
  
    return await poll.update(data);
  } catch (err) {
    if (err instanceof BallotError) throw err;
    throw new BallotError({ id: ERROR_ID, message: err });
  }
};

export const pollSettingByPollId = async (pollId, data) => {
  try {
    return await PollSettings.update(
      data,
      { where: { pollId } }
    );
  } catch (err) {
    throw new BallotError({ id: 'UPDATE_POLL_SETTING', message: err });
  }
};

export const pollPositions = async (userId) => {
  try {
    return await Poll.update({
      position: sequelize.literal('position + 1'),
    }, {
      where: {
        userId,
        isDeleted: false,
      },
    });
  } catch (err) {
    throw new BallotError({ id: 'UPDATE_POLL_POSITIONS', message: err });
  }
};

export const correctOptionId = async (data) => {
  const options = await get.optionsByQuestionId(data.questionId);

  let setOptionId = false;
  data.WEB.correctOptionId = data.WEB.correctOptionId.trim();

  options.forEach((option) => {
    if (!setOptionId && option.optionText === data.WEB.correctOptionId) {
      data.WEB.correctOptionId = option.id;
      setOptionId = true;
    }
  });
};

export const pollType = async (pollId, userId, pollType) =>
  updateByKeyValues(pollId, userId, ['type'], [pollType]);

export const pollQuestion = async (questionId, question) => {
  try {
    return await PollQuestion.update({ question }, { where: { id: questionId } });
  } catch (err) {
    throw new BallotError({ id: 'UPDATE_QUESTION', message: err });
  }
};

export const pollSettings = async (pollId, data) => {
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
      WEB = {}
    } = data;
    return await PollSettings.update({
      pollId,
      anonymousVoting,
      profanityFilterEnabled,
      generalLimit: voteLimit,
      generalLimitPeriod: voteLimitPeriod,
      textReply,
      WEBVotingEnabled: !!data.WEB,
      WEBTemplateName: WEB.selectedTemplate,
      WEBBackgroundURI: WEB.selectedBackground,
      fontId: WEB.fontId,
      WEBIsHorizontal: WEB.isHorizontal,
      WEBMultiSelect: WEB.multiSelect,
      fontProvider: WEB.fontProvider,
      WEBWidgetVoting: WEB.widgetVoting,
      WEBStoryLinkURL: WEB.storyLinkURL,
      WEBStoryLinkText: WEB.storyLinkText,
      WEBStoryLinkImage: WEB.storyLinkImage,
      WEBNextLinkButtonTitle: WEB.nextLinkButtonTitle,
      WEBNextPollId: WEB.nextPollId,
      WEBNextType: WEB.nextType,
      WEBResultsEnabled: WEB.resultsEnabled,
      WEBShowCorrectOption: WEB.showCorrectOption,
      WEBCorrectOptionId: WEB.correctOptionId,
      WEBCorrectAnswerText: WEB.correctAnswerText,
      WEBCorrectOptionPoints: WEB.correctOptionPoints,
      WEBResultPageText: WEB.resultPageText,
      WEBOnPollClosing: WEB.onPollClosing,
      stayTunedTemplate: WEB.stayTunedTemplate,
      stayTunedBackground: WEB.stayTunedBackground,
      WEBCallToActionText: WEB.callToActionText,
      WEBCallToActionSelectedBackground: WEB.callToActionSelectedBackground,
      scheduled,
      scheduledStart,
      scheduledStop,
      TWText: TW && TW.TWText,
      TWImage: TW && TW.TWImage,
      TWPollType: TW && TW.TWPollType,
      TWPostId: TW && TW.TWPostId,
      facebookEnabled: !!sources.FB,
      fbPollingType: FB && FB.type,
      fbPage: FB && FB.page,
      fbPostId: FB && FB.postId,
      keywordsEnabled
    }, { where: { pollId } });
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

  await removePollDDB({
    pollId,
    isDeletion: false,
    userId
  });

  await webPollLib.stopPoll(pollId);
};

export const activate = async (poll, user) => {
  await updateByKeyValues(poll.id, user.id, ['isActive'], [true]);
  await insertDataIntoDDB({
    poll: poll,
    userData: user,
    makePollActive: true,
    isNew: false
  });
};