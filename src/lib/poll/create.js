import Poll from '../../models/poll';
import PollQuestion from '../../models/poll_question';
import PollOption from '../../models/poll_option';
import PollSetting from '../../models/poll_settings';
import BallotError from '../errors/BallotError';
import User from '../../models/user';

export { default as insertDataIntoDDB } from './DB/insertPollIntoDDB';

export const poll = async (userId, data) => {
  try {
    const user = await User.findByPk(userId);
    const pollData = await Poll.build({
      userId,
      isActive: data.isActive,
      isDeleted: false,
      type: data.type,
      position: data.position,
      label: data.label,
      engagementTemplateId: data.engagementTemplateId || null,
      phoneNumber: user.phoneNumber,
      whitelistId: data.whitelistId,
      brandingName: data.brandingName,
      brandingImage: data.brandingImage,
      brandingLink: data.brandingLink,
      logo: data.logo
    }).save();

    return pollData.dataValues.id;
  } catch (err) {
    throw new BallotError({ id: 'INSERT_POLL', message: err });
  }
};

export const pollQuestion = async ({ pollId, question, description }) => {
  try {
    const data = await PollQuestion.build({
      pollId,
      question,
      description,
      order: 2,
      isDeleted: false,
    }).save();
    return data.dataValues.id;
  } catch (err) {
    throw new BallotError({ id: 'INSERT_POLL_QUESTION', message: err });
  }
};

const getOptionsByQuestionId = async (questionId) => {
  try {
    return await PollOption.findAll({
      where: {
        questionId,
      },
    });
  } catch (err) {
    throw new BallotError({
      message: err,
      id: 'POLL_OPTIONS_BY_QUESTION_ID',
      statusCode: 500,
    });
  }
};

export const pollSettings = async (data, userId) => {
  try {
    const { pollId, type, questionId, sources, textReply, WEB = {} } = data;

    if (type === 'poll' && WEB.correctAnswerText) {
      const correctOption = (await getOptionsByQuestionId(questionId)).find(
        ({ optionText }) =>
          optionText.toLowerCase().includes(WEB.correctAnswerText.toLowerCase())
      );
      if (correctOption) {
        WEB.correctOptionId = correctOption.id;
      }
    }
    const pollSettings = await PollSetting.build({
      pollId,
      cmsEnabled: !!sources.CMS,
      scheduled: data.scheduled,
      scheduledStart: data.scheduledStart,
      scheduledStop: data.scheduledStop,
      fbPollingType: data.FB && data.FB.type,
      fbPage: data.FB && data.FB.page && data.FB.page,
      fbPostId: data.FB && data.FB.postId,
      twitterEnabled: !!sources.TW,
      facebookEnabled: !!sources.FB,
      WEBVotingEnabled: !!sources.WEB,
      anonymousVoting: data.anonymousVoting,
      profanityFilterEnabled: data.profanityFilterEnabled,
      whitelistId: data.whitelistId,
      generalLimit: data.voteLimit,
      generalLimitPeriod: data.voteLimitPeriod,
      smsEnabled: !!sources.SMS,
      textReply,
      WEBTemplateName: WEB.selectedTemplate,
      WEBBackgroundURI: WEB.selectedBackground,
      WEBWidgetVoting: WEB.widgetVoting,
      WEBStoryLinkURL: WEB.storyLinkURL,
      WEBStoryLinkText: WEB.storyLinkText,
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
      fontId: WEB.fontId,
      fontProvider: WEB.fontProvider,
      questionTextColor: WEB.questionTextColor,
      answerBackgroundColor: WEB.answerBackgroundColor,
      answerBorderColor: WEB.answerBorderColor,
      answerTextColor: WEB.answerTextColor,
      hoverAnswerBackgroundColor: WEB.hoverAnswerBackgroundColor,
      hoverAnswerTextColor: WEB.hoverAnswerTextColor,
      cornerStyle: WEB.cornerStyle,
      WEBIsHorizontal: WEB.isHorizontal,
      WEBMultiSelect: WEB.multiSelect,
      WEBResultsEnabled: WEB.resultsEnabled,
      WEBShowCorrectOption: WEB.showCorrectOption,
      WEBCanSkip: WEB.canSkip,
      WEBTimeLimit: WEB.timeLimit || -1,
      WEBCorrectOptionId: WEB.correctOptionId,
      WEBCorrectAnswerText: WEB.correctAnswerText,
      WEBCorrectOptionPoints: WEB.correctOptionPoints,
      WEBResultPageText: WEB.resultPageText,
      WEBOnPollClosing: WEB.onPollClosing,
      stayTunedTemplate: WEB.stayTunedTemplate,
      stayTunedBackground: WEB.stayTunedBackground,
      WEBCallToActionText: WEB.callToActionText,
      WEBCallToActionSelectedBackground: WEB.callToActionSelectedBackground,
      TWText: data.TW && data.TW.TWText,
      TWImage: data.TW && data.TW.TWImage,
      TWPollType: data.TW && data.TW.TWPollType,
      TWPostId: data.TW && data.TW.TWPostId,
      keywordsEnabled: data.keywordsEnabled,
      product: data.product || 'engage',
      optInText: data.optInText,
      isOptInEnabled: data.isOptInEnabled,
      randomize: data.randomize != null ? data.randomize : true,
      correctOrder: data.correctOrder,
      restrictedValidationEnabled: data.restrictedValidationEnabled,
      restrictedValidationCount: data.restrictedValidationCount,
      authenticationEmail: (data.authenticationMethods || {}).email,
      authenticationPasswordFree: (data.authenticationMethods || {})
        .passwordFree,
      authenticationFacebook: (data.authenticationMethods || {}).facebook,
      authenticationGoogle: (data.authenticationMethods || {}).google,
      authenticationMicrosoft: (data.authenticationMethods || {}).microsoft,
      badgeImage: data.badgeImage,
    }).save();
    return pollSettings;
  } catch (err) {
    throw new BallotError({ id: 'INSERT_POLL_SETTINGS', message: err });
  }
};

const collectOptionsDataToInsert = (data) => {
  const options = [];
  let option;
  const questionId = data.questionId;
  for (let i = 0; i < data.options.length; i++) {
    option = data.options[i];
    options.push({
      questionId,
      optionText: option.text,
      optionImage: option.optionImage || null,
      TWHashtag: option.TWHashtag || null,
      isDeleted: false,
      order: option.order != null ? option.order : (i + 1),
      correctRank: option.correctRank != null ? option.correctRank : null,
      nextLink: option.nextLink || null,
      nextLinkType: option.nextLinkType || null,
    });
  }
  return options;
};

export const bulkInsertOptions = async (data) => {
  try {
    const options = collectOptionsDataToInsert(data);
    return await PollOption.bulkCreate(options);
  } catch (err) {
    throw new BallotError({ id: 'BULK_INSERT_OPTIONS', message: err });
  }
};
