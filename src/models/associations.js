import User from './user';
import UserSettings from './user_settings';
import UserGroup from './user_group';
import UserAsset from './user_asset';
import UserFeature from './user_feature';
import UserFeatureProperties from './user_features_properties';
import UserNotification from './user_notifications';
import Notification from './notification';
import Poll from './poll';
import Stream from './stream';
import AppSumoCode from './appsumo_code';
import EndpointSetting from './endpoint_setting';
import MediumToken from './medium_token';
import PasswordReset from './password_reset';
import Plan from './plan';
import PlanFeature from './plan_feature';
import PlanLength from './plan_length';
import PlanLimit from './plan_limit';
import PlanLocation from './plan_location';
import PlanMediumConfig from './plan_medium_config';
import PlanTier from './plan_tier';
import PlanUserStatus from './plan_user_status';
import PollOption from './poll_option';
import PollQuestion from './poll_question';
import Medium from './medium';
import Asset from './asset';
import Group from './group';
import GroupAsset from './group_asset';
import Invite from './invite';
import OnAirSchedule from './on_air_schedule';
import Template from './template';
import Feature from './feature';
import Limit from './limit';
import View from './view';
import PollGroup from './poll_group';
import EngagementFolder from './engagement_folder';
import Whitelist from './whitelist';
import VoteLog from './vote_log';
import PollVoter from './poll_voter';
import VoterPoint from './voter_point';
import Feedback from './feedback';
import ActivePollId from './active_poll_id';
import ActiveTwitterPoll from './active_twitter_poll';
import AnalyticsOptionSource from './analytics_option_source';
import ChatGuest from './chat_guest';
import FeedbackVoter from './feedback_voter';
import ClearedPhoneNumber from './cleared_phone_number';
import ChatSetting from './chat_setting';
import OptionPoint from './option_point';
import WebPoll from './web_poll';
import Keywords from './keywords';
import UserPollResponses from './user_poll_responses';
import Onboarding from './onboarding';

export function initializeAssociations() {
  // User associations
  User.belongsTo(Plan, { foreignKey: 'planId' });
  Plan.hasMany(User, { foreignKey: 'planId' });

  // User & UserSettings associations
  User.hasOne(UserSettings, { foreignKey: 'userId' });

  // User & Onboarding associations
  User.hasOne(Onboarding, { foreignKey: 'userId' });
  Onboarding.belongsTo(User, { foreignKey: 'userId' });

  // User & UserGroup associations
  User.belongsToMany(Group, {
    through: UserGroup,
    foreignKey: 'userId',
    otherKey: 'groupId',
  });

  // User & UserAsset associations
  Asset.belongsToMany(User, {
    through: UserAsset,
    foreignKey: 'assetId',
    otherKey: 'userId',
  });

  // Poll associations
  User.hasMany(Poll, { foreignKey: 'userId' });
  Poll.belongsTo(User, { foreignKey: 'userId' });
  Poll.belongsTo(Whitelist, { foreignKey: 'whitelistId' });
  Poll.belongsTo(PollGroup, { foreignKey: 'pollGroupId' });
  Poll.hasMany(PollVoter, { foreignKey: 'pollId' });
  Poll.hasMany(Feedback, { foreignKey: 'pollId' });

  // PollGroup associations
  PollGroup.belongsTo(User, { foreignKey: 'userId' });
  PollGroup.belongsTo(Whitelist, { foreignKey: 'whitelistId' });
  PollGroup.hasMany(Poll, { foreignKey: 'pollGroupId' });

  // Engagement folder associations
  User.hasMany(EngagementFolder, { foreignKey: 'userId' });
  EngagementFolder.belongsTo(User, { foreignKey: 'userId' });
  EngagementFolder.hasMany(Poll, { foreignKey: 'folderId' });
  EngagementFolder.hasMany(PollGroup, { foreignKey: 'folderId' });
  Poll.belongsTo(EngagementFolder, { foreignKey: 'folderId' });
  PollGroup.belongsTo(EngagementFolder, { foreignKey: 'folderId' });

  // Stream associations
  User.belongsToMany(Stream, { through: 'event_streams' });
  Stream.belongsToMany(User, { through: 'event_streams' });

  // AppSumoCode associations
  User.hasMany(AppSumoCode, { foreignKey: 'redeemingUserId' });

  // EndpointSetting associations
  User.hasMany(EndpointSetting, { foreignKey: 'userId' });

  // MediumToken associations
  User.hasMany(MediumToken, { foreignKey: 'userId' });
  Medium.hasMany(MediumToken, { foreignKey: 'mediumId' });

  // PasswordReset associations
  User.hasMany(PasswordReset, { foreignKey: 'userId' });

  // TODO: verify Plan associations
  Plan.belongsTo(PlanLength, { foreignKey: 'lengthId' });
  Plan.belongsTo(PlanLocation, { foreignKey: 'locationId' });
  Plan.belongsTo(PlanUserStatus, { foreignKey: 'userStatusId' });
  Plan.belongsTo(PlanMediumConfig, { foreignKey: 'mediumId' });
  Plan.belongsTo(PlanTier, { foreignKey: 'tierId' });

  // PlanFeature associations
  PlanTier.hasMany(PlanFeature, { foreignKey: 'tierId' });
  PlanFeature.belongsTo(Feature, { foreignKey: 'featureId' });

  // PlanLimit associations
  Plan.hasMany(PlanLimit, { foreignKey: 'planId' });
  PlanLimit.belongsTo(Limit, { foreignKey: 'limitId' });

  // Asset & Group associations
  Asset.belongsToMany(Group, {
    through: GroupAsset,
    foreignKey: 'assetId',
    otherKey: 'groupId',
  });

  // Invite associations
  Invite.hasOne(User, {
    sourceKey: 'invitedUserId',
    foreignKey: 'userId',
  });

  // OnAirSchedule associations
  OnAirSchedule.belongsTo(Template, {
    foreignKey: 'templateId',
    targetKey: 'templateId',
  });

  // PollQuestion & PollOption associations
  PollQuestion.hasMany(PollOption, { foreignKey: 'questionId' });

  // View associations
  User.hasMany(View, { foreignKey: 'userId' });

  // User & UserFeature associations
  User.belongsToMany(Feature, {
    through: UserFeature,
    foreignKey: 'userId',
    otherKey: 'featureId',
  });

  Feature.hasMany(UserFeature, { foreignKey: 'featureId' });
  UserFeature.hasMany(UserFeatureProperties, { foreignKey: 'userFeatureId' });

  // User & UserNotification associations
  User.hasMany(UserNotification, { foreignKey: 'userId' });
  UserNotification.belongsTo(Notification, { foreignKey: 'notificationId' });

  // VoteLog associations
  VoteLog.belongsTo(PollVoter, { foreignKey: 'voterId' });
  VoteLog.belongsTo(Poll, { foreignKey: 'pollId' });
  VoteLog.belongsTo(PollOption, { foreignKey: 'optionId' });

  // VoterPoint associations
  VoterPoint.belongsTo(PollVoter, { foreignKey: 'voterId' });

  // PollVoter associations
  PollVoter.belongsTo(Poll, { foreignKey: 'pollId' });
  PollVoter.belongsTo(PollOption, { foreignKey: 'optionId' });
  PollVoter.hasMany(VoteLog, { foreignKey: 'voterId' });
  PollVoter.hasMany(VoterPoint, { foreignKey: 'voterId' });

  // Feedback associations
  Feedback.belongsTo(User, { foreignKey: 'userId' });
  Feedback.belongsTo(Poll, { foreignKey: 'pollId' });

  // FeedbackVoter associations
  FeedbackVoter.belongsTo(Feedback, { foreignKey: 'feedbackId' });
  FeedbackVoter.belongsTo(PollVoter, { foreignKey: 'voterId' });

  // OptionPoint associations
  OptionPoint.belongsTo(Poll, { foreignKey: 'pollId' });
  OptionPoint.belongsTo(PollOption, { foreignKey: 'optionId' });

  // ActivePollId associations
  ActivePollId.belongsTo(Poll, { foreignKey: 'pollId' });
  ActivePollId.belongsTo(User, { foreignKey: 'userId' });

  // ActiveTwitterPoll associations
  ActiveTwitterPoll.belongsTo(Poll, { foreignKey: 'pollId' });
  ActiveTwitterPoll.belongsTo(PollOption, { foreignKey: 'optionId' });

  // AnalyticsOptionSource associations
  AnalyticsOptionSource.belongsTo(Poll, { foreignKey: 'pollId' });

  // UserPollResponses (daily responses usage) associations
  UserPollResponses.belongsTo(Poll, { foreignKey: 'pollId' });

  // ChatGuest associations
  ChatGuest.belongsTo(ChatSetting, { foreignKey: 'chatId' });

  // ClearedPhoneNumber associations
  ClearedPhoneNumber.belongsTo(User, { foreignKey: 'userId' });

  // WebPoll associations
  WebPoll.belongsTo(Poll, { foreignKey: 'pollId' });
  WebPoll.belongsTo(User, { foreignKey: 'userId' });

  Keywords.belongsTo(Poll, { foreignKey: 'pollId' });
  Keywords.belongsTo(PollOption, { foreignKey: 'optionId' });
  Keywords.belongsTo(User, { foreignKey: 'userId' });
}
