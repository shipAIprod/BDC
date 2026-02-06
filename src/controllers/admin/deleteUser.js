import MediumToken from '../../models/medium_token';
import OnAirSchedule from '../../models/on_air_schedule';
import PasswordReset from '../../models/password_reset';
import PaymentLog from '../../models/payment_log';
import PollOption from '../../models/poll_option';
import PresentationPageLink from '../../models/poll_presentation_link';
import PollQuestion from '../../models/poll_question';
import PollSetting from '../../models/poll_settings';
import Poll from '../../models/poll';
import UserGroup from '../../models/user_group';
import UserNotification from '../../models/user_notifications';
import UserSettings from '../../models/user_settings';
import UserTemplate from '../../models/user_template';
import UserAsset from '../../models/user_asset';
import AppsumoCode from '../../models/appsumo_code';
import User from '../../models/user';
import EndpointSetting from '../../models/endpoint_setting';
import Invite from '../../models/invite';
import TwilioController from '../../controllers/twilio/controller';
import * as EmailController from '../../api/email/email.controller';
import * as MessagingService from '../../controllers/twilio/messagingService';
import PossibleEventCode from '../../models/possible_event_code';
import UserFeature from '../../models/user_feature';
import UserFeatureProperties from '../../models/user_features_properties';
import BallotError from '../../lib/errors/BallotError';
import Feedback from '../../models/feedback';
import ActiveTwitterPoll from '../../models/active_twitter_poll';
import OptionPoint from '../../models/option_point';
import ActivePollId from '../../models/active_poll_id';
import WebPoll from '../../models/web_poll';
import AnalyticsOptionSource from '../../models/analytics_option_source';
import PollGroup from '../../models/poll_group';
import PollVoter from '../../models/poll_voter';
import VoteLog from '../../models/vote_log';
import UserPollResponses from '../../models/user_poll_responses';

// import Tour from '../../models/tour'; // add tour when ready to merge with master
const { Op } = require('sequelize');

const getUserPollIds = async (userId) =>
  await Poll.findAll({ where: { userId }, raw: true })
    .catch()
    .map((poll) => poll.id);

const getFeatureIds = async (userId) =>
  await UserFeature.findAll({ where: { userId }, raw: true })
    .catch()
    .map((feature) => feature.id);
const getActivePoll = async (userId) =>
  await Poll.findOne({
    where: { isActive: true, isDeleted: false, userId },
    raw: true,
  }).catch();
const getQuestions = async (pollIds) =>
  await PollQuestion.findAll({ where: { pollId: pollIds }, raw: true }).catch();
const getOptions = async (questionIds) =>
  await PollOption.findAll({
    where: { questionId: questionIds },
    raw: true,
  }).catch();
const getUserInfo = async (userId) =>
  await User.findOne({
    where: { userId },
    include: [UserSettings],
    raw: true,
  }).catch();

// const deleteFromUserTours = userId => Tour.destroy({ where: { userId } });

const deleteFromMediumTokens = (userId) =>
  MediumToken.destroy({ where: { userId } }).catch();

const deleteFromEndpointSettings = (userId) =>
  EndpointSetting.destroy({ where: { userId } }).catch();

const deleteFromPaymentLogs = (userId) =>
  PaymentLog.destroy({ where: { userId } }).catch();

const deleteFromPasswordResets = (userId) =>
  PasswordReset.destroy({ where: { userId } }).catch();

const deleteFromOnAirSchedules = (userId) =>
  OnAirSchedule.destroy({ where: { userId } }).catch();

const deleteFromNotifications = (userId) =>
  UserNotification.destroy({ where: { userId } }).catch();

const deleteFromUserSettings = (userId) =>
  UserSettings.destroy({ where: { userId } }).catch();

const deleteFromUserGroups = (userId) =>
  UserGroup.destroy({ where: { userId } }).catch();

const deleteFromUserFeatures = (userId) =>
  UserFeature.destroy({ where: { userId } }).catch();

const deleteFromUserFeaturesProperties = (featureIds) =>
  UserFeatureProperties.destroy({
    where: { userFeatureId: { [Op.in]: featureIds } },
  }).catch();

const deleteFromUserTemplates = (userId) =>
  UserTemplate.destroy({ where: { userId } }).catch();

const deleteFromUserAssets = (userId) =>
  UserAsset.destroy({ where: { userId } }).catch();

const deleteFromAuthUser = (userId) =>
  User.destroy({ where: { userId } }).catch();

const deleteFromPolls = (userId) => Poll.destroy({ where: { userId } }).catch();

const deleteFromPollGroups = (userId) =>
  PollGroup.destroy({ where: { userId } }).catch();

const deleteFromInvites = (userId) =>
  Invite.destroy({
    where: {
      [Op.or]: [
        {
          invitedUserId: userId,
        },
        {
          userId,
        },
      ],
    },
  }).catch();

const clearFromAppSumoCodes = (userId) =>
  AppsumoCode.update(
    { redeemingUserId: null },
    { where: { redeemingUserId: userId } }
  ).catch();

const deleteFromPresentationPageLink = (pollIds) =>
  PresentationPageLink.destroy({ where: { pollId: pollIds } }).catch();

const deleteFromPollSettings = (pollIds) =>
  PollSetting.destroy({ where: { pollId: pollIds } }).catch();

const deleteQuestions = (pollIds) =>
  PollQuestion.destroy({ where: { pollId: pollIds } }).catch();

const deleteFromPollVoters = (pollIds) =>
  PollVoter.destroy({ where: { pollId: { [Op.in]: pollIds } } }).catch();

const deleteFromVoteLogs = (pollIds) =>
  VoteLog.destroy({ where: { pollId: { [Op.in]: pollIds } } }).catch();

const deleteFromUserPollResponses = (userId) =>
  UserPollResponses.destroy({ where: { userId } }).catch();

const deletePollQuestionsOptions = async (pollIds) => {
  const questionIds = (await getQuestions(pollIds)).map(({ id }) => id);
  return PollOption.destroy({ where: { questionId: questionIds } }).catch();
};

const getFeedbackIds = async (pollIds) => {
  const feedbacks = await Feedback.findAll({
    where: {
      pollId: {
        [Op.in]: pollIds,
      },
    },
    attributes: ['feedbackId'],
    raw: true,
  });
  return feedbacks.map((feedback) => feedback.feedbackId);
};

const getHashtags = async (pollIds) => {
  const twitterPolls = await ActiveTwitterPoll.findAll({
    where: {
      pollId: {
        [Op.in]: pollIds,
      },
    },
    attributes: ['hashtag'],
    raw: true,
  });
  return twitterPolls.map((poll) => poll.hashtag);
};

const deleteActiveTwitterPollIds = async (pollId) => {
  const hashtags = await getHashtags([pollId]);
  if (hashtags.length > 0) {
    await ActiveTwitterPoll.destroy({
      where: {
        hashtag: {
          [Op.in]: hashtags,
        },
      },
    });
  }
};

const deleteFeedback = async (pollIds) => {
  const feedbackIds = await getFeedbackIds(pollIds);
  if (feedbackIds.length > 0) {
    await Feedback.destroy({
      where: {
        feedbackId: {
          [Op.in]: feedbackIds,
        },
      },
    });
  }
};

const deleteOptionPoints = async (pollIds) => {
  const questionIds = (await getQuestions(pollIds)).map(({ id }) => id);
  const optionIds = (await getOptions(questionIds)).map(({ id }) => id);

  if (optionIds.length > 0) {
    await OptionPoint.destroy({
      where: {
        optionId: {
          [Op.in]: optionIds,
        },
      },
    });
  }
};

const deleteActivePollIds = async (pollId) => {
  await ActivePollId.destroy({
    where: { pollId },
  });
};

const deletePoll = async (pollIds) => {
  await Poll.update(
    { isDeleted: true },
    { where: { id: { [Op.in]: pollIds } } }
  );
};

const deleteWebPoll = async (pollIds) => {
  await WebPoll.destroy({
    where: { pollId: { [Op.in]: pollIds } },
  });
};

const deleteAnalyticsOptionSource = async (pollIds) => {
  await AnalyticsOptionSource.destroy({
    where: { pollId: { [Op.in]: pollIds } },
  });
};

const deleteFromDDB = async (userId, pollIds) => {
  const activePoll = await getActivePoll(userId);
  await deleteFeedback(pollIds);
  if (activePoll && activePoll.id) {
    await deleteActiveTwitterPollIds(activePoll.id);
    await deleteActivePollIds(activePoll.id);
  }
  await deleteOptionPoints(pollIds);
  await deleteAnalyticsOptionSource(pollIds);
  await deleteWebPoll(pollIds);
  await deletePoll(pollIds);
  // User is deleted in deleteFromCoreTables (after poll_groups) to satisfy FK order
};

const deleteFromIndependentTables = async (userId, pollIds) => {
  await Promise.all([
    deleteFromMediumTokens(userId),
    deleteFromEndpointSettings(userId),
    deleteFromPaymentLogs(userId),
    deleteFromVoteLogs(pollIds),
    deleteFromPollVoters(pollIds),
    deleteFromUserPollResponses(userId),
    deleteFromPasswordResets(userId),
    deleteFromOnAirSchedules(userId),
    deleteFromNotifications(userId),
    deleteFromUserSettings(userId),
    deleteFromUserGroups(userId),
    deleteFromUserTemplates(userId),
    deleteFromUserAssets(userId),
    deletePollQuestionsOptions(pollIds),
    deleteFromPresentationPageLink(pollIds),
    deleteFromPollSettings(pollIds),
    deleteFromInvites(userId),
    clearFromAppSumoCodes(userId),
  ]);
};

const deleteFromCoreTables = async (userId) => {
  await deleteFromPollGroups(userId);
  await deleteFromPolls(userId);
  await deleteFromAuthUser(userId);
};

const notifyTeam = async (user) => {
  await EmailController.sendEmail({
    subject: `User Deleted ${user.email}`,
    body: 'All data for this user has been removed.',
    email: process.env.supportMail,
  });
};

const deletePhoneNumbers = (user) => {
  const messagingSid = user['user_setting.messagingSid'];
  const phoneSID = user['user_setting.phoneSID'];
  if (messagingSid) {
    return MessagingService.removeServicePhoneNumbers(messagingSid, null);
  } else if (phoneSID) {
    return TwilioController.removePhoneNumber(phoneSID);
  }
};

const releaseEventCode = async (eventCode) => {
  await PossibleEventCode.update(
    { used: null },
    { where: { code: eventCode } }
  );
};

const processDeletion = async (userId) => {
  try {
    const userInfo = await getUserInfo(userId);
    if (userInfo) {
      const pollIds = await getUserPollIds(userId);
      await deletePhoneNumbers(userInfo);
      await deleteFromDDB(userId, pollIds);
      const featureIds = await getFeatureIds(userId);
      await deleteFromIndependentTables(userId, pollIds);
      await deleteFromUserFeaturesProperties(featureIds);
      await deleteFromUserFeatures(userId);
      await deleteQuestions(pollIds);
      await deleteFromCoreTables(userId);
      await releaseEventCode(userInfo.eventCode);
      await notifyTeam(userInfo);
    }
  } catch (error) {
    throw new BallotError({
      message: error,
      id: 'DELETE_USER_PROCESS',
      statusCode: 500,
    });
  }
};

export default {
  process: processDeletion,
};
