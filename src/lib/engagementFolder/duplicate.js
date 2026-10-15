import { v4 as uuidv4 } from 'uuid';
import BallotError from '../errors/BallotError';
import * as pollLib from '../poll';
import * as analyticsLib from '../analytics';
import * as pollGroupLib from '../pollGroup';
import * as userInfoLib from '../userInfo';
import EngagementFolder from '../../models/engagement_folder';
import Poll from '../../models/poll';
import PollGroup from '../../models/poll_group';
import User from '../../models/user';

const COPY_SUFFIX = ' (Copy)';

const withCopySuffix = (label = '') => {
  const trimmed = `${label}`.trim() || 'Untitled';
  return `${trimmed}${COPY_SUFFIX}`;
};

const transformFolder = (folder, engagementCount = 0) => {
  if (!folder) return null;
  const plain = folder.get ? folder.get({ plain: true }) : folder;
  return {
    ...plain,
    folderId: plain.id,
    engagementCount,
  };
};

const countEngagementsInFolder = async (folderId) => {
  const [pollCount, pollGroupCount] = await Promise.all([
    Poll.count({
      where: {
        folderId,
        isDeleted: false,
      },
    }),
    PollGroup.count({
      where: {
        folderId,
        deleted: false,
      },
    }),
  ]);
  return pollCount + pollGroupCount;
};

const getSourceFolder = async ({ userId, folderId }) => {
  const folder = await EngagementFolder.findOne({
    where: {
      id: folderId,
      userId: +userId,
      deleted: false,
    },
  });

  if (!folder) return null;

  const [polls, pollGroups, engagementCount] = await Promise.all([
    Poll.findAll({
      where: {
        folderId,
        userId: +userId,
        isDeleted: false,
        pollGroupId: null,
      },
      attributes: ['id', 'label'],
    }),
    PollGroup.findAll({
      where: {
        folderId,
        userId: +userId,
        deleted: false,
      },
      attributes: ['id', 'label'],
    }),
    countEngagementsInFolder(folderId),
  ]);

  const engagements = [
    ...polls.map((poll) => ({ type: 'poll', id: poll.id, label: poll.label })),
    ...pollGroups.map((group) => ({ type: 'pollgroup', id: group.id, label: group.label })),
  ];

  return {
    ...transformFolder(folder, engagementCount),
    engagements,
  };
};

const createEmptyFolder = async ({ userId, label, imageUrl = null }) => {
  const id = uuidv4();
  const now = new Date().toISOString();

  await EngagementFolder.create({
    id,
    userId: +userId,
    label,
    labelLowerCase: label.toLowerCase(),
    imageUrl,
    position: 1,
    deleted: false,
    dateCreated: now,
    dateModified: now,
  });

  return transformFolder(await EngagementFolder.findByPk(id), 0);
};

const buildSources = (settings = {}) => {
  const sources = {
    WEB: !!settings.WEBVotingEnabled,
    SMS: !!settings.smsEnabled,
    FB: !!settings.facebookEnabled,
    TW: !!settings.twitterEnabled,
    CMS: !!settings.cmsEnabled,
  };

  if (!Object.keys(sources).some((key) => sources[key])) {
    sources.WEB = true;
  }

  return sources;
};

const buildCreatePayloadFromPoll = (sourcePoll, { product = 'engage', label } = {}) => {
  const settings = sourcePoll.poll_setting || {};
  const question = (sourcePoll.poll_questions && sourcePoll.poll_questions[0]) || {};
  const options = (question.poll_options || [])
    .filter((option) => !option.isDeleted)
    .sort((a, b) => (a.order || 0) - (b.order || 0));

  let correctOptionId = null;
  if (settings.WEBCorrectOptionId) {
    const correctOption = options.find((option) => option.id === settings.WEBCorrectOptionId);
    correctOptionId = correctOption ? correctOption.optionText : null;
  }

  return {
    product,
    label: label || withCopySuffix(sourcePoll.label || question.question || 'Engagement'),
    question: question.question || '',
    description: question.description || '',
    options: options.map((option, index) => ({
      text: option.optionText,
      optionImage: option.optionImage || null,
      TWHashtag: option.TWHashtag || null,
      order: option.order || index + 1,
      correctRank: option.correctRank != null ? option.correctRank : null,
      nextLink: option.nextLink || null,
      nextLinkType: option.nextLinkType || null,
    })),
    type: sourcePoll.type || 'poll',
    isActive: false,
    scheduled: !!settings.scheduled,
    scheduledStart: settings.scheduledStart || null,
    scheduledStop: settings.scheduledStop || null,
    textReply: settings.textReply || '',
    brandingName: sourcePoll.brandingName || '',
    brandingImage: sourcePoll.brandingImage || '',
    brandingLink: sourcePoll.brandingLink || '',
    logo: sourcePoll.logo || '',
    badgeImage: settings.badgeImage || null,
    sources: buildSources(settings),
    voteLimit: settings.generalLimit,
    voteLimitPeriod: settings.generalLimitPeriod,
    anonymousVoting: !!settings.anonymousVoting,
    profanityFilterEnabled: !!settings.profanityFilterEnabled,
    keywordsEnabled: !!settings.keywordsEnabled,
    randomize: settings.randomize != null ? settings.randomize : true,
    correctOrder: settings.correctOrder || null,
    restrictedValidationEnabled: !!settings.restrictedValidationEnabled,
    restrictedValidationCount: settings.restrictedValidationCount || null,
    whitelistId: sourcePoll.whitelistId || null,
    engagementTemplateId: sourcePoll.engagementTemplateId || null,
    optInText: settings.optInText || '',
    isOptInEnabled: !!settings.isOptInEnabled,
    authenticationMethods: {
      email: !!settings.authenticationEmail,
      passwordFree: !!settings.authenticationPasswordFree,
      facebook: !!settings.authenticationFacebook,
      google: !!settings.authenticationGoogle,
      microsoft: !!settings.authenticationMicrosoft,
    },
    FB: settings.facebookEnabled
      ? {
        type: settings.fbPollingType,
        page: settings.fbPage,
        postId: settings.fbPostId,
      }
      : undefined,
    TW: settings.twitterEnabled
      ? {
        TWText: settings.TWText,
        TWImage: settings.TWImage,
        TWPollType: settings.TWPollType,
        TWPostId: settings.TWPostId,
      }
      : undefined,
    WEB: {
      selectedTemplate: settings.WEBTemplateName || 'nextGen',
      selectedBackground: settings.WEBBackgroundURI || 'none',
      selectedHeaderImage: settings.WEBHeaderImageURI || null,
      selectedHeaderVideo: settings.WEBHeaderVideoURL || null,
      headerMediaType: settings.WEBHeaderMediaType || 'image',
      widgetVoting: settings.WEBWidgetVoting,
      storyLinkURL: settings.WEBStoryLinkURL,
      storyLinkText: settings.WEBStoryLinkText,
      storyLinkImage: settings.WEBStoryLinkImage,
      answerFeedbackEnabled: !!settings.WEBAnswerFeedbackEnabled,
      correctAnswerFeedback: settings.WEBCorrectAnswerFeedback || null,
      incorrectAnswerFeedback: settings.WEBIncorrectAnswerFeedback || null,
      answerFeedbackURL: settings.WEBAnswerFeedbackURL || null,
      answerFeedbackURLLabel: settings.WEBAnswerFeedbackURLLabel || null,
      nextLinkButtonTitle: settings.WEBNextLinkButtonTitle,
      nextPollId: null,
      nextType: settings.WEBNextType === 'poll' ? 'none' : (settings.WEBNextType || 'none'),
      fontId: settings.fontId,
      fontProvider: settings.fontProvider,
      questionTextColor: settings.questionTextColor,
      answerBackgroundColor: settings.answerBackgroundColor,
      answerBorderColor: settings.answerBorderColor,
      answerTextColor: settings.answerTextColor,
      hoverAnswerBackgroundColor: settings.hoverAnswerBackgroundColor,
      hoverAnswerTextColor: settings.hoverAnswerTextColor,
      cornerStyle: settings.cornerStyle,
      isHorizontal: settings.WEBIsHorizontal,
      multiSelect: settings.WEBMultiSelect,
      resultsEnabled: settings.WEBResultsEnabled,
      showCorrectOption: settings.WEBShowCorrectOption,
      canSkip: settings.WEBCanSkip,
      timeLimit: settings.WEBTimeLimit || -1,
      correctOptionId,
      correctAnswerText: settings.WEBCorrectAnswerText || correctOptionId,
      correctOptionPoints: settings.WEBCorrectOptionPoints,
      resultPageText: settings.WEBResultPageText,
      onPollClosing: settings.WEBOnPollClosing,
      stayTunedTemplate: settings.stayTunedTemplate,
      stayTunedBackground: settings.stayTunedBackground,
      callToActionText: settings.WEBCallToActionText,
      callToActionSelectedBackground: settings.WEBCallToActionSelectedBackground,
    },
  };
};

const createPollFromPayload = async ({ userId, payload, folderId = null, userData }) => {
  await pollLib.update.pollPositions(userId);

  const pollId = await pollLib.create.poll(userId, {
    ...payload,
    isActive: false,
  });

  const questionId = await pollLib.create.pollQuestion({
    pollId,
    question: payload.question,
    description: payload.description,
  });

  const createBody = {
    ...payload,
    pollId,
    questionId,
    isActive: false,
  };

  await pollLib.create.bulkInsertOptions(createBody);

  if ((createBody.WEB || {}).correctOptionId) {
    await pollLib.update.correctOptionId(createBody);
  }

  await pollLib.create.pollSettings(createBody, userId);

  if (folderId) {
    await Poll.update(
      { folderId },
      { where: { id: pollId, userId: +userId } },
    );
  }

  const poll = await pollLib.get.byIdAndUserId(pollId, userId);

  await analyticsLib.edit({
    poll,
    optionsToResetVotes: 'all',
  });

  await pollLib.create.insertDataIntoDDB({
    poll,
    userData,
    makePollActive: false,
    isNew: true,
  });

  return pollId;
};

const clonePoll = async ({
  userId,
  sourcePollId,
  folderId = null,
  product = 'engage',
  userData,
}) => {
  const sourcePoll = await pollLib.get.byIdAndUserId(sourcePollId, userId);
  const payload = buildCreatePayloadFromPoll(sourcePoll, { product });
  return createPollFromPayload({ userId, payload, folderId, userData });
};

const clonePollGroup = async ({
  userId,
  sourceGroupId,
  folderId = null,
  userData,
}) => {
  const sourceGroup = await pollGroupLib.getOneByUserId({
    userId,
    pollGroupId: sourceGroupId,
  });

  if (!sourceGroup) {
    throw new BallotError({
      id: 'DUPLICATE_ENGAGEMENT_FOLDER',
      message: 'Poll group not found',
      statusCode: 404,
    });
  }

  const newPollIds = [];
  for (const sourcePollId of sourceGroup.pollIds || []) {
    const newPollId = await clonePoll({
      userId,
      sourcePollId,
      folderId: null,
      product: 'pollGroup',
      userData,
    });
    newPollIds.push(newPollId);
  }

  const newGroupId = await pollGroupLib.create({
    userId,
    badgeImage: sourceGroup.badgeImage,
    label: withCopySuffix(sourceGroup.label || 'Engagement'),
    brandingName: sourceGroup.brandingName,
    brandingImage: sourceGroup.brandingImage,
    brandingLink: sourceGroup.brandingLink,
    logo: sourceGroup.logo,
    pollIds: newPollIds,
    groupResults: sourceGroup.groupResults,
    groupArticles: sourceGroup.groupArticles,
    timingContext: sourceGroup.timingContext,
    showCongrats: sourceGroup.showCongrats,
    engagementTemplateId: sourceGroup.engagementTemplateId,
    engagementTypeId: sourceGroup.engagementTypeId,
    whitelistId: sourceGroup.whitelistId,
    gameLogo: sourceGroup.gameLogo,
    leaderboardEnabled: !!sourceGroup.leaderboardEnabled,
    scoring: sourceGroup.scoring || 'none',
    authenticationMethods: sourceGroup.authenticationMethods,
    optInText: sourceGroup.optInText || '',
    isOptInEnabled: !!sourceGroup.isOptInEnabled,
  });

  if (folderId) {
    await PollGroup.update(
      { folderId },
      { where: { id: newGroupId, userId: +userId } },
    );
  }

  try {
    const info = await userInfoLib.get(userId);
    const numPollGroups = (info && info.numPollGroups) || 0;
    await userInfoLib.update({
      userId,
      numPollGroups: numPollGroups + 1,
    });
  } catch (err) {
    // Non-fatal: folder duplicate should still succeed if count refresh fails
  }

  return newGroupId;
};

export const duplicate = async ({ userId, folderId }) => {
  try {
    const sourceFolder = await getSourceFolder({ userId, folderId });

    if (!sourceFolder) {
      throw new BallotError({
        id: 'DUPLICATE_ENGAGEMENT_FOLDER',
        message: 'Folder not found',
        statusCode: 404,
      });
    }

    const user = await User.findByPk(userId);
    if (!user) {
      throw new BallotError({
        id: 'DUPLICATE_ENGAGEMENT_FOLDER',
        message: 'User not found',
        statusCode: 404,
      });
    }

    const plainUser = user.get ? user.get({ plain: true }) : user;
    const userData = {
      id: plainUser.userId || userId,
      accountName: plainUser.accountName,
      email: plainUser.email,
    };

    const engagements = sourceFolder.engagements || [];
    const newFolder = await createEmptyFolder({
      userId,
      label: withCopySuffix(sourceFolder.label),
      imageUrl: sourceFolder.imageUrl || null,
    });

    for (const engagement of engagements) {
      if (engagement.type === 'poll') {
        await clonePoll({
          userId,
          sourcePollId: engagement.id,
          folderId: newFolder.folderId,
          product: 'engage',
          userData,
        });
      } else if (engagement.type === 'pollgroup') {
        await clonePollGroup({
          userId,
          sourceGroupId: engagement.id,
          folderId: newFolder.folderId,
          userData,
        });
      }
    }

    const engagementCount = await countEngagementsInFolder(newFolder.folderId);
    const folder = await EngagementFolder.findByPk(newFolder.folderId);

    return transformFolder(folder, engagementCount);
  } catch (err) {
    if (err instanceof BallotError) throw err;
    throw new BallotError({
      id: 'DUPLICATE_ENGAGEMENT_FOLDER',
      message: err,
      statusCode: 500,
    });
  }
};

export default duplicate;
