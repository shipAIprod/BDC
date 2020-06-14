import Feature from '../../models/feature';
import UserFeature from '../../models/user_feature';
import UserFeatureProperties from '../../models/user_features_properties';

const getDefault = () =>
  Feature.findAll({
    where: {
      default: true
    },
    raw: true
  });

const addFeaturesForUser = async (userId) => {
  const defaultFeatures = await getDefault();
  const userFeatures = await UserFeature.bulkCreate(defaultFeatures.map(({ id: featureId }) => ({ userId, featureId })));
  await UserFeatureProperties.bulkCreate(userFeatures.map(({ dataValues: { id: userFeatureId } }) => ({ userFeatureId, key: 'enabled', value: true })));
};

export default {
  addFeaturesForUser
};
