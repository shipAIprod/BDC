import FeaturesController from '../../controllers/user/feature';
import * as pollLib from './poll';
import { chatCallsEnabled } from './chat';

const getByUserId = async (userId) => {
  const features = await FeaturesController.getUserFeatures(userId);
  
  // Transform array of feature objects to object with feature names as keys
  const featuresObject = features.reduce((acc, feature) => {
    acc[feature.name] = feature.enabled === 'true' || feature.enabled === true;
    return acc;
  }, {});

  
  const {
    audienceQa,
    feedbackUpvotingEnabled,
    feedbackModerationEnabled,
    anonymityEnabled,
    profanityFilterEnabled,
    chat,
    captchaEnabled,
    autoShowRepliesEnabled,
  } = featuresObject;

  return {
    audienceQa,
    feedbackUpvotingEnabled,
    feedbackModerationEnabled,
    anonymityEnabled,
    profanityFilterEnabled,
    chat,
    chatCallsEnabled: chatCallsEnabled(featuresObject),
    captchaEnabled,
    autoShowRepliesEnabled,
  };
};

const getByPollId = async (pollId) => {
  const pollData = await pollLib.getById(pollId);
  const pollSetting = pollData && pollData.poll_setting ? pollData.poll_setting : {};
  
  const {
    feedbackModerationEnabled = false,
    anonymousVoting = false,
    profanityFilterEnabled = false,
  } = pollSetting;
  
  return {
    feedbackModerationEnabled,
    anonymityEnabled: anonymousVoting, // Mapear anonymousVoting a anonymityEnabled
    profanityFilterEnabled,
  };
};

const isFeatureEnabled = async ({ name, userId }) => {
  try {
    const features = await getByUserId(userId);
    return features[name];
  } catch (error) {
    return true;
  }
};

const isFeatureEnabledForPoll = async ({ name, pollId }) => {
  try {
    const features = await getByPollId(pollId);
    return features[name];
  } catch (error) {
    return true;
  }
};

export { getByUserId, getByPollId, isFeatureEnabled, isFeatureEnabledForPoll };
