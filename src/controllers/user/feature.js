import connection from '../../modules/DDBConnection';
import UserFeature from '../../models/user_feature';
import Feature from '../../models/feature';
import UserFeatureProperties from '../../models/user_features_properties';
import BallotError from '../../lib/errors/BallotError';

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

//TODO: move to features lib
const getFeatureByName = async (name) => {  
  try {
    return await Feature.findOne({
      where: {
        name
      }
    });
  } catch(e) {
    throw new BallotError({ message: e, id: 'USER_FEATURE_GET_BY_NAME', statusCode: 500 });
  }
};

//TODO: move to userFeatures lib
const getFeature = async (userId, featureId) => {
  try {
    return await UserFeature.findOne({
      where: {
        userId,
        featureId
      }
    });
  } catch(e) {
    throw new BallotError({ message: e, id: 'USER_FEATURE_GET_ONE', statusCode: 500 });
  }
};

//TODO: MOVE TO DDB PROVIDER LIB
const setProfanityProperty = async (userId, enabled) => {
  try {
    return await connection.update({
      TableName: 'user-info',
      Key: {
        userId: +userId,
      },
      UpdateExpression: 'set profanityFilterEnabled = :enabled',
      ExpressionAttributeValues: {
        ':enabled': enabled,
      },
      ReturnValues: 'ALL_NEW',
    }).promise();
  } catch(e) {
    throw new BallotError({ message: e, id: 'USER_FEATURE_SET_PROFANITY', statusCode: 500 });
  }
};

const setProperty = async ({ propertyName, key, value, userId }) => {
  //TODO: MOVE TO A MIDDLEWARE
  const { id: featureId } = await getFeatureByName(propertyName);
  if (!featureId) {
    throw new BallotError({ message: 'Feature not found', id: 'USER_FEATURE_SET_PROPERTY', statusCode: 404 });
  }

  //TODO: MOVE TO AUTH MIDDLEWARE
  const { id: userFeatureId } = await getFeature(userId, featureId);
  if (!featureId) {
    throw new BallotError({ message: 'Feature is not available for this user', id: 'USER_FEATURE_SET_PROPERTY', statusCode: 403 });
  }

  if (propertyName === 'profanityFilterEnabled') {
    await setProfanityProperty(userId, value);
  }
  
  //TODO: MOVE TO userFeatureProperties LIB
  try {
    return UserFeatureProperties.update({
      value: `${value}`
    }, {
      where: {
        userFeatureId,
        key
      }
    });
  } catch(e) {
    throw new BallotError({ message: e, id: 'USER_FEATURE_SET_PROPERTY', statusCode: 500 });
  }
};

export default {
  getUserFeatures,
  setProperty
};