import featuresController from '../user/feature';

export const isModerationEnabled = async (userId) => {
  try {
    const features = await featuresController.getUserFeatures(userId);
    const data = features.find((feature) => feature.name === 'feedbackModerationEnabled');
    return data && data.enabled === 'true';
  } catch (error) {
    return false;
  }
};