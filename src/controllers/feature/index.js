import Feature from '../../models/feature';
import UserFeature from '../../models/user_feature';
import UserFeatureProperties from '../../models/user_features_properties';
import FeaturesController from '../../controllers/user/feature';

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
  chatEnabled: false
};

const addFeaturesForUser = async (userId) => {
  const defaultFeatures = await getDefault();
  const userFeatures = await UserFeature.bulkCreate(defaultFeatures.map(({ id: featureId }) => ({ userId, featureId })));
  const getFeatureById = (id) => defaultFeatures.find(({ id: featureId }) => id === featureId);
  await UserFeatureProperties.bulkCreate(userFeatures.map(({ dataValues: { id: userFeatureId, featureId } }) => ({ userFeatureId, key: 'enabled', value: `${featureEnabledSetting[(getFeatureById(featureId) || {}).name]}` || `false` })));
  for (const feature in featureEnabledSetting) {
    await FeaturesController.setUserFeature(userId, feature, featureEnabledSetting[feature]);
  }
};

export default {
  addFeaturesForUser
};
