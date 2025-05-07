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

export function initializeAssociations() {
  // User associations
  User.belongsTo(Plan, { foreignKey: 'planId' });
  Plan.hasMany(User, { foreignKey: 'planId' });

  // User & UserSettings associations
  User.hasOne(UserSettings, {foreignKey: 'userId'});

  // User & UserGroup associations
  User.belongsToMany(Group, {
    through: UserGroup,
    foreignKey: 'userId',
    otherKey: 'groupId'
  });

  // User & UserAsset associations
  Asset.belongsToMany(User, {
    through: UserAsset,
    foreignKey: 'assetId',
    otherKey: 'userId',
  });

  // Poll associations
  User.hasMany(Poll, {foreignKey: 'userId'});

  // Stream associations
  User.belongsToMany(Stream, { through: 'event_streams' });
  Stream.belongsToMany(User, { through: 'event_streams' });

  // AppSumoCode associations
  User.hasMany(AppSumoCode, {foreignKey: 'redeemingUserId'});

// EndpointSetting associations
  User.hasMany(EndpointSetting, {foreignKey: 'userId'});

  // MediumToken associations
  User.hasMany(MediumToken, {foreignKey: 'userId'});
  Medium.hasMany(MediumToken, {foreignKey: 'mediumId'});

  // PasswordReset associations
  User.hasMany(PasswordReset, {foreignKey: 'userId'});

  // TODO: verify Plan associations
  Plan.belongsTo(PlanLength, {foreignKey: 'lengthId'});
  Plan.belongsTo(PlanLocation, {foreignKey: 'locationId'});
  Plan.belongsTo(PlanUserStatus, {foreignKey: 'userStatusId'});
  Plan.belongsTo(PlanMediumConfig, { foreignKey: 'mediumId' });
  Plan.belongsTo(PlanTier, {foreignKey: 'tierId'});

  // PlanFeature associations
  PlanTier.hasMany(PlanFeature, {foreignKey: 'tierId'});
  PlanFeature.belongsTo(Feature, {foreignKey: 'featureId'});

  // PlanLimit associations
  Plan.hasMany(PlanLimit, {foreignKey: 'planId'});
  PlanLimit.belongsTo(Limit, {foreignKey: 'limitId'});

  // Asset & Group associations
  Asset.belongsToMany(Group, {
    through: GroupAsset,
    foreignKey: 'assetId',
    otherKey: 'groupId'
  });

  // Invite associations
  Invite.hasOne(User, {
    sourceKey: 'invitedUserId',
    foreignKey: 'userId'
  });

  // OnAirSchedule associations
  OnAirSchedule.belongsTo(Template, {
    foreignKey: 'templateId',
    targetKey: 'templateId'
  });

  // PollQuestion & PollOption associations
  PollQuestion.hasMany(PollOption, {foreignKey: 'questionId'});

  // View associations
  User.hasMany(View, {foreignKey: 'userId'});

  // User & UserFeature associations
  User.belongsToMany(Feature, {
    through: UserFeature,
    foreignKey: 'userId',
    otherKey: 'featureId'
  });

  Feature.hasMany(UserFeature, { foreignKey: 'featureId' });
  UserFeature.hasMany(UserFeatureProperties, { foreignKey: 'userFeatureId' });

  // User & UserNotification associations
  User.hasMany(UserNotification, {foreignKey: 'userId'});
  UserNotification.belongsTo(Notification, {foreignKey: 'notificationId'});


}