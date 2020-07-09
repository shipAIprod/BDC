import connection from '../../modules/DDBConnection';
import UserFeature from '../../models/user_feature';
import Feature from '../../models/feature';
import UserFeatureProperties from '../../models/user_features_properties';

const getUserFeatures = async (userId) => {
  const data = [];
  const features = await Feature.findAll({
    include: [{
      model: UserFeature,
      where: {
        userId
      },
      include: [ UserFeatureProperties ]
    }]
  });

  features.forEach((feature) => {
    const {
      name,
      displayName,
      user_features: [{
        user_feature_properties: properties
      }]
    } = feature;
    const obj = {
      name,
      displayName
    };
    properties.forEach((property) => obj[property.key] = property.value);
    data.push(obj);
  });
  return data;
};

const getFeatureByName = (name) =>
  Feature.findOne({
    where: {
      name
    }
  });

const getUserFeature = (userId, featureId) =>
  UserFeature.findOne({
    where: {
      userId,
      featureId
    }
  });

const setUserFeature = (userId, propertyName, enabled) =>
  connection.update({
    TableName: 'user-info',
    Key: {
      userId: +userId,
    },
    UpdateExpression: `SET ${propertyName} = :enabled`,
    ExpressionAttributeValues: {
      ':enabled': enabled,
    },
    ReturnValues: 'ALL_NEW',
  }).promise();

const setProperty = async ({ propertyName, key, value, userId, allowedProperties }) => {
  const { id: featureId } = await getFeatureByName(propertyName);
  if (!featureId) {
    throw new Error('Feature not found');
  }
  const { id: userFeatureId } = await getUserFeature(userId, featureId);
  if (!featureId) {
    throw new Error('Feature is not available for this user');
  }
  if (allowedProperties.indexOf(propertyName) !== -1) {
    await setUserFeature(userId, propertyName, value);
  }
  return UserFeatureProperties.update({
    value: `${value}`
  }, {
    where: {
      userFeatureId,
      key
    }
  });
};

export default {
  getUserFeatures,
  setProperty,
  setUserFeature
};