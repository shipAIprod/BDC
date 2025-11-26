import UserFeature from '../../models/user_feature';
import Feature from '../../models/feature';
import UserFeatureProperties from '../../models/user_features_properties';
import BallotError from '../../lib/errors/BallotError';
import * as featureLib from '../../lib/features';

const getUserFeatures = async (userId) => {
  const features = await featureLib.getFeaturesByUserId(userId);
  return features.map((feature) => featureLib.toJSON(feature.get()));
};

//TODO: move to features lib
const getFeatureByName = async (name) => {
  try {
    return await Feature.findOne({
      where: {
        name,
      },
    });
  } catch (e) {
    throw new BallotError({
      message: e,
      id: 'USER_FEATURE_GET_BY_NAME',
      statusCode: 500,
    });
  }
};

//TODO: move to userFeatures lib
const getFeature = async (userId, featureId) => {
  try {
    return await UserFeature.findOne({
      where: {
        userId,
        featureId,
      },
    });
  } catch (e) {
    throw new BallotError({
      message: e,
      id: 'USER_FEATURE_GET_ONE',
      statusCode: 500,
    });
  }
};

const setUserFeature = async (userId, propertyName, enabled) => {
  try {
    // Update the user feature
    await UserFeature.update(
      { [propertyName]: enabled },
      {
        where: { userId: +userId },
        returning: false, // MySQL doesn't support returning
      }
    );

    // Fetch the updated record to match DynamoDB's ReturnValues: 'ALL_NEW' behavior
    const updatedFeature = await UserFeature.findOne({
      where: { userId: +userId },
    });

    if (!updatedFeature) {
      throw new BallotError({
        message: 'User feature not found after update',
        id: 'USER_FEATURE_UPDATE',
        statusCode: 404,
      });
    }

    return updatedFeature.get({ plain: true });
  } catch (e) {
    throw new BallotError({
      message: e,
      id: 'USER_FEATURE_UPDATE',
      statusCode: 500,
    });
  }
};

const setProperty = async ({
  propertyName,
  key,
  value,
  userId,
  allowedProperties,
}) => {
  //TODO: MOVE TO A MIDDLEWARE
  const { id: featureId } = await getFeatureByName(propertyName);
  if (!featureId) {
    throw new BallotError({
      message: 'Feature not found',
      id: 'USER_FEATURE_SET_PROPERTY',
      statusCode: 404,
    });
  }

  //TODO: MOVE TO AUTH MIDDLEWARE
  const { id: userFeatureId } = await getFeature(userId, featureId);
  if (!featureId) {
    throw new BallotError({
      message: 'Feature is not available for this user',
      id: 'USER_FEATURE_SET_PROPERTY',
      statusCode: 403,
    });
  }
  if (allowedProperties.indexOf(propertyName) !== -1) {
    await setUserFeature(userId, propertyName, value);
  }

  //TODO: MOVE TO userFeatureProperties LIB
  try {
    return UserFeatureProperties.update(
      {
        value: `${value}`,
      },
      {
        where: {
          userFeatureId,
          key,
        },
      }
    );
  } catch (e) {
    throw new BallotError({
      message: e,
      id: 'USER_FEATURE_SET_PROPERTY',
      statusCode: 500,
    });
  }
};

export default {
  getUserFeatures,
  setProperty,
  setUserFeature,
};
