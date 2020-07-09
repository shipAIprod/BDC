import Feature from '../../models/feature';
import UserFeature from '../../models/user_feature';
import UserFeatureProperties from '../../models/user_features_properties';
import BallotError from '../errors/BallotError';

export const getFeaturesByUserId = async (userId) => {
  try {
    return await Feature.findAll({
      include: [{
        model: UserFeature,
        where: {
          userId
        },
        include: [UserFeatureProperties]
      }]
    });
  } catch (e) {
    throw new BallotError({ message: e, id: '', statusCode: 500 });
  }
};

export const toJSON = (feature) => {
  const {
    user_features: [{
      user_feature_properties: properties
    }]
  } = feature;

  const copy = {
    ...feature
  };
  
  properties.forEach((property) => copy[property.key] = property.value);
  delete copy.user_features;

  return copy;
};