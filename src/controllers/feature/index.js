import Feature from '../../models/feature';
import UserFeature from '../../models/user_feature';
import UserFeatureProperties from '../../models/user_features_properties';
import FeaturesController from '../../controllers/user/feature';
import * as Sentry from '@sentry/node';

const getDefault = () =>
  Feature.findAll({
    where: {
      default: true
    },
    raw: true
  });

const featureEnabledSetting = {
  audienceQa: true,
  feedbackUpvotingEnabled: true,
  feedbackModerationEnabled: false,
  anonymityEnabled: false,
  profanityFilterEnabled: false,
  chat: false,
  autoShowRepliesEnabled: false
};

const addFeaturesForUser = async ({ group, userId }) => {
  Sentry.configureScope((scope) => {
    scope.setTag('group', group);
    scope.setTag('userId', userId);
  });
  const defaultFeatures = await getDefault();
  const userFeatures = await UserFeature.bulkCreate(
    defaultFeatures.map(({ id: featureId }) => ({ userId, featureId }))
  );
  const getFeatureById = (id) => defaultFeatures.find(({ id: featureId }) => id === featureId);
  await UserFeatureProperties.bulkCreate(
    userFeatures.map(({ dataValues: { id: userFeatureId, featureId } }) => 
      ({ 
        userFeatureId,
        key: 'enabled',
        value: ((getFeatureById(featureId) || {}).name === 'chat' && group === 'chat')
          ? 'true' : `${featureEnabledSetting[(getFeatureById(featureId) || {}).name]}` || 'false'
      })
    )
  );
  for (const feature in featureEnabledSetting) {
    await FeaturesController.setUserFeature(
      userId,
      feature,
      (feature === 'chat' && group === 'chat') ? true : featureEnabledSetting[feature]
    );
  }

  // by default, all users cannot make any chat calls
  await FeaturesController.setUserFeature(userId, 'chatAudioEnabled', false);
  await FeaturesController.setUserFeature(userId, 'chatVideoEnabled', false);
};

export default {
  addFeaturesForUser
};
