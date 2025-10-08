const Filter = require('bad-words');

const BallotError = require('../lib/BallotError');
const { default: Feature } = require('../../../controllers/user/feature');
const { default: UserFeature } = require('../../../models/user_feature');
const {
  default: UserFeatureProperties,
} = require('../../../models/user_features_properties');
const { default: PollSetting } = require('../../../models/poll_settings');

const filter = new Filter();
filter.removeWords('god');

const isUserLevelFeatureEnabled = async (userId, featureName) => {
  try {
    const feature = await Feature.findOne({
      where: { name: featureName },
    });

    if (!feature) {
      return false;
    }

    const userFeature = await UserFeature.findOne({
      where: {
        userId: +userId,
        featureId: feature.id,
      },
      include: [
        {
          model: UserFeatureProperties,
          required: false,
        },
      ],
    });

    if (!userFeature) {
      return false;
    }

    if (
      userFeature.UserFeatureProperties &&
      userFeature.UserFeatureProperties.length > 0
    ) {
      const enabledProperty = userFeature.UserFeatureProperties.find(
        (prop) => prop.key === 'enabled'
      );
      return enabledProperty ? enabledProperty.value === 'true' : false;
    }

    return false;
  } catch (err) {
    throw new BallotError({
      message: err,
      id: 'IS_USER_LEVEL_FEATURE_ENABLED',
      statusCode: 500,
    });
  }
};

const isPollLevelFeatureEnabled = async (pollId, featureName) => {
  try {
    const pollSetting = await PollSetting.findOne({
      where: { pollId: +pollId },
    });
    return pollSetting ? pollSetting[featureName] : false;
  } catch (err) {
    throw new BallotError({
      message: err,
      id: 'IS_POLL_LEVEL_FEATURE_ENABLED',
      statusCode: 500,
    });
  }
};

const isProfane = async ({ pollId = -1, userId, feedback }) => {
  try {
    const profanityEnabled =
      pollId !== -1
        ? await isPollLevelFeatureEnabled(pollId, 'profanityFilterEnabled')
        : await isUserLevelFeatureEnabled(userId, 'profanityFilterEnabled');
    return profanityEnabled && filter.isProfane(feedback);
  } catch (err) {
    console.log('isProfane function failed. Error:', err);
    return false;
  }
};

const isAnonymous = async ({ pollId = -1, userId }) => {
  try {
    return pollId !== -1
      ? await isPollLevelFeatureEnabled(pollId, 'anonymousVoting')
      : await isUserLevelFeatureEnabled(userId, 'anonymityEnabled');
  } catch (err) {
    console.log('isAnonymous function failed. Error:', err);
    return false;
  }
};

module.exports = {
  isProfane,
  isAnonymous,
};
