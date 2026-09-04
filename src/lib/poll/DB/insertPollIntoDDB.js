import User from '../../../models/user';
import View from '../../../models/view';
import PollSetting from '../../../models/poll_settings';
import WebPoll from '../../../models/web_poll';
import ActivePollId from '../../../models/active_poll_id';
import OptionPoint from '../../../models/option_point';
import getAccessToken from '../../../controllers/user/getAccessToken';
import TwitterHashtags from './twitterHashtags';
import clients from '../../../api/event/clients';
import * as userInfoDDBLib from '../../../lib/userInfo';
import BallotError from '../../../lib/errors/BallotError';
import { Op } from 'sequelize';
import { removePollId } from './removePoll';
const fbMediumId = 1;
// TODO: We don't use views right now, disabling this for now
const clearPriorWebPollEndpointSettings = async (playEndpoint) => {
  const webPoll = await WebPoll.findOne({
    where: { playEndpoint },
  });

  if (!webPoll) {
    return false;
  }

  const updatedWebPoll = await webPoll.update({
    playEndpoint: 'null',
  });

  return updatedWebPoll;
};

export const insertWebPollIntoDDB = async ({
  poll,
  userData,
  makePollActive,
}) => {
  const webPollData = {
    pollId: +poll.id,
    type: poll.type,
    userId: +userData.id,
    questions: poll.poll_questions.map((q) => ({
      text: q.question,
      description: q.description,
      id: +q.id,
      order: +q.order || 1,
      options: q.poll_options.map((o) => ({
        text: o.optionText,
        image: o.optionImage || null,
        optionImageId: o.optionImageId || null,
        nextLink: o.nextLink || null,
        nextLinkType: o.nextLinkType || null,
        id: +o.id,
        order: +o.order,
        correctRank: o.correctRank != null ? +o.correctRank : null,
      })),
    })),
    isActive: !!makePollActive,
    stopTimeStamp: poll.stopDate ? new Date(poll.stopDate).getTime() : 0,
    templateName: poll.poll_setting.WEBTemplateName || 'nextGen',
    templateType: poll.poll_setting.WEBTemplateType || 'list',
    backgroundName:
      poll.poll_setting.WEBBackgroundURI ||
      '/8bcf9a0ef6dfe79c43e8ea8347d4a5b357d87433503cf9.90515299.jpg',
    headerImageURI: poll.poll_setting.WEBHeaderImageURI || null,
    headerVideoURL: poll.poll_setting.WEBHeaderVideoURL || null,
    headerMediaType: poll.poll_setting.WEBHeaderMediaType || 'image',
    fontId: poll.poll_setting.fontId || 'Open Sans',
    questionTextColor: poll.poll_setting.questionTextColor || '#FFFFFF',
    answerBackgroundColor: poll.poll_setting.answerBackgroundColor || '#FFFFFF',
    answerBorderColor: poll.poll_setting.answerBorderColor || '#FFFFFF',
    answerTextColor: poll.poll_setting.answerTextColor || '#FFFFFF',
    hoverAnswerBackgroundColor: poll.poll_setting.hoverAnswerBackgroundColor || '#FFFFFF00',
    hoverAnswerTextColor: poll.poll_setting.hoverAnswerTextColor || '#FFFFFF',
    cornerStyle: poll.poll_setting.cornerStyle || 'round',
    isHorizontal: poll.poll_setting.WEBIsHorizontal || null,
    multiSelect: poll.poll_setting.WEBMultiSelect || null,
    fontProvider: poll.poll_setting.fontProvider || 'google',
    onPollClosing: poll.poll_setting.WEBOnPollClosing || 'tuned',
    stayTunedTemplate: poll.poll_setting.stayTunedTemplate || 'spectrum',
    stayTunedBackground: poll.poll_setting.stayTunedBackground || null,
    preloaderEnabled: true,
    votingEnabled: poll.poll_setting.WEBVotingWidget || true,
    storyLinkURL: poll.poll_setting.WEBStoryLinkURL || null,
    storyLinkText: poll.poll_setting.WEBStoryLinkText || null,
    storyLinkImage: poll.poll_setting.WEBStoryLinkImage || null,
    nextLinkButtonTitle: poll.poll_setting.WEBNextLinkButtonTitle || null,
    nextPollId: poll.poll_setting.WEBNextPollId || null,
    nextType: poll.poll_setting.WEBNextType || 'none',
    resultsEnabled: poll.poll_setting.WEBResultsEnabled,
    showCorrectOption: poll.poll_setting.WEBShowCorrectOption,
    canSkip: poll.poll_setting.WEBCanSkip,
    timeLimit: poll.poll_setting.WEBTimeLimit || -1,
    correctOptionId: poll.poll_setting.WEBCorrectOptionId || null,
    correctAnswerText: poll.poll_setting.WEBCorrectAnswerText || null,
    correctOptionPoints: poll.poll_setting.WEBCorrectOptionPoints || false,
    callToActionText: poll.poll_setting.WEBCallToActionText || '',
    callToActionSelectedBackground:
      poll.poll_setting.WEBCallToActionSelectedBackground || '',
    resultsPageText: poll.poll_setting.WEBResultPageText || null,
    scheduled: !!poll.poll_setting.scheduled,
    scheduledStart: poll.poll_setting.scheduledStart
      ? new Date(poll.poll_setting.scheduledStart).getTime()
      : null,
    scheduledStop: poll.poll_setting.scheduledStop
      ? new Date(poll.poll_setting.scheduledStop).getTime()
      : null,
    generalLimit: poll.poll_setting.generalLimit || -1,
    generalLimitPeriod: poll.poll_setting.generalLimitPeriod || 'year',
    keywordsEnabled: poll.poll_setting.keywordsEnabled,
    product: poll.poll_setting.product,
    optInText: poll.poll_setting.optInText,
    isOptInEnabled: poll.poll_setting.isOptInEnabled,
    lastModifiedDate: new Date().getTime(),
  };

  // First try to find existing WebPoll
  const existingWebPoll = await WebPoll.findOne({
    where: { pollId: +poll.id },
  });

  let webPoll;
  if (existingWebPoll) {
    // Update existing WebPoll
    await existingWebPoll.update(webPollData);
    // Fetch the updated record
    webPoll = await WebPoll.findOne({
      where: { pollId: +poll.id },
      raw: true,
    });
  } else {
    // Create new WebPoll
    webPoll = await WebPoll.create(webPollData);
  }

  return webPoll;
};

const removeWebPollFromDDB = async (poll) =>
  await WebPoll.destroy({
    where: { pollId: +poll.id },
  });

const insertPollIdsIntoDDB = async ({ poll, user }) =>
  await ActivePollId.create({
    pollId: poll.id,
    userId: user.id,
    TW: !!poll.poll_setting.twitterEnabled,
    FB: !!poll.poll_setting.facebookEnabled,
    WEB: !!poll.poll_setting.WEBVotingEnabled,
    SMS: !!poll.poll_setting.smsEnabled,
  });

// TODO: Remove
const getUserInfo = async (id) =>
  await User.findOne({
    where: { id: id },
    include: [
      {
        model: View,
        where: {
          isDeleted: false,
        },
      },
    ],
    raw: true,
  });

const editPollAttributes = async (poll) => {
  const [affectedCount] = await PollSetting.update(
    {
      generalLimit: poll.poll_setting.generalLimit,
      generalLimitPeriod: poll.poll_setting.generalLimitPeriod,
      textReply:
        poll.poll_setting.textReply ||
        'Thank you for voting. Powered by digitaljoyengage.com',
      whitelistId: poll.poll_setting.whitelistId,
      smsEnabled: poll.poll_setting.whitelistId ? true : false,
    },
    {
      where: { pollId: poll.id },
    }
  );

  // Fetch updated record to match DynamoDB's ReturnValues: 'ALL_NEW'
  const updatedPoll = await PollSetting.findOne({
    where: { pollId: poll.id },
  });

  return updatedPoll;
};

const editPollCorrectOptionPoints = async (poll) => {
  const [affectedCount] = await OptionPoint.update(
    {
      points: +poll.poll_setting.WEBCorrectOptionPoints,
    },
    {
      where: { optionId: +poll.poll_setting.WEBCorrectOptionId },
    }
  );

  return affectedCount;
};

/**
 * Sync option_point table with poll's correct option points.
 * Destroys all existing rows for this poll, then creates one for the correct option if points > 0.
 * Prevents duplicates and ensures edits take effect.
 */
export const syncOptionPoints = async (poll) => {
  try {
    const { WEBCorrectOptionId, WEBCorrectOptionPoints } = poll.poll_setting || {};

    await OptionPoint.destroy({ where: { pollId: poll.id } });

    if (WEBCorrectOptionId && WEBCorrectOptionPoints) {
      await OptionPoint.create({
        optionId: +WEBCorrectOptionId,
        points: +WEBCorrectOptionPoints,
        pollId: poll.id,
      });
    }
  } catch (e) {
    throw new BallotError({
      message: e,
      id: 'INSERT_CORRECT_OPTION_POINTS',
      statusCode: 500,
    });
  }
};

const insertPollCorrectOptionPointsIntoDDB = async (poll) => {
  const { WEBCorrectOptionId, WEBCorrectOptionPoints } = poll.poll_setting || {};
  if (!WEBCorrectOptionId || !WEBCorrectOptionPoints) return;
  await syncOptionPoints(poll);
};

const putPollDataIntoDDBForActivePoll = async ({ poll, userData }) => {
  await insertPollIdsIntoDDB({
    poll,
    user: userData,
  });
  await userInfoDDBLib.setLastActiveTemplate({
    userId: userData.id,
    pollId: poll.id,
    templateName: (poll.poll_setting || {}).WEBTemplateName || 'nextGen',
  });

  !!poll.poll_setting.WEBVotingEnabled &&
  poll.poll_setting.WEBCorrectOptionId &&
  poll.poll_setting.WEBCorrectOptionPoints
    ? await insertPollCorrectOptionPointsIntoDDB(poll)
    : null;
};

const putPollDataIntoDDBForInactivePoll = async ({ poll, userData }) => {
  await editPollAttributes(poll);
  const ps = poll.poll_setting || {};
  if (ps.WEBVotingEnabled && ps.WEBCorrectOptionId && ps.WEBCorrectOptionPoints) {
    await insertPollCorrectOptionPointsIntoDDB(poll);
  }
};

const putPollDataIntoDDB = ({ poll, userData, makePollActive }) =>
  makePollActive
    ? putPollDataIntoDDBForActivePoll({ poll, userData })
    : putPollDataIntoDDBForInactivePoll({ poll, userData });

const notifyClients = async ({ poll, userData, makePollActive, isNew }) => {
  // Create a copy to avoid mutating the original object
  const pollData = JSON.parse(JSON.stringify(poll));
  const accountName = userData.accountName;

  if (makePollActive && (!pollData.isActive || isNew)) {
    pollData.isActive = true;
    await clients.broadcast('/poll', accountName, 'newActive', pollData);
  }

  pollData.isActive = makePollActive;
  if (!pollData.poll_setting.WEBShowCorrectOption) {
    pollData.poll_setting.WEBCorrectOptionId = null;
    pollData.poll_setting.WEBCorrectAnswerText = null;
  }

  await clients.broadcast('/poll', pollData.id, 'change', {
    delta: false,
    set: pollData,
  });
};

const insertData = async ({ poll, userData, makePollActive, isNew }) => {
  try {
    if (poll.poll_setting.facebookEnabled) {
      userData.fbAccessToken = await getAccessToken(userData.id, fbMediumId);
    }
    if (!!poll.poll_setting.WEBVotingEnabled) {
      await insertWebPollIntoDDB({ poll, userData, makePollActive });
      if (!!makePollActive) {
        await userInfoDDBLib.setLastActiveTemplate({
          userId: userData.id,
          pollId: poll.id,
          templateName: (poll.poll_setting || {}).WEBTemplateName || 'nextGen',
        });
      }
    } else {
      await removeWebPollFromDDB(poll);
    }

    // Removing the poll if it's single poll for update active polls ids
    poll.poll_setting.product === 'engage' &&
      (await removePollId(poll.id, userData.id));
    await TwitterHashtags.update(poll, makePollActive);
    await putPollDataIntoDDB({ poll, userData, makePollActive });
    await notifyClients({ poll, userData, makePollActive, isNew });
  } catch (err) {
    throw new BallotError({ id: 'INSERT_DATA_INTO_DDB', message: err });
  }
};

export default insertData;
