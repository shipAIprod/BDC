const userLib = require('./user');
const pollLib = require('./poll');
const { chatCallsEnabled } = require('./chat');

const getByUserId = async (userId) => {
  const user = await userLib.getById(userId);
  const {
    audienceQa,
    feedbackUpvotingEnabled,
    feedbackModerationEnabled,
    anonymityEnabled,
    profanityFilterEnabled,
    chat,
    captchaEnabled,
    autoShowRepliesEnabled
  } = user;

  return {
    audienceQa,
    feedbackUpvotingEnabled,
    feedbackModerationEnabled,
    anonymityEnabled,
    profanityFilterEnabled,
    chat,
    chatCallsEnabled: chatCallsEnabled(user),
    captchaEnabled,
    autoShowRepliesEnabled
  };
};

const getByPollId = async (pollId) => {
  const {
    feedbackModerationEnabled = false,
    anonymityEnabled = false,
    profanityFilterEnabled = false
  } = await pollLib.getById(pollId) || {};
  return {
    feedbackModerationEnabled,
    anonymityEnabled,
    profanityFilterEnabled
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

module.exports = {
  getByUserId,
  getByPollId,
  isFeatureEnabled,
  isFeatureEnabledForPoll
};
