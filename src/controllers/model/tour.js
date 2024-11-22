function getTourModel () {
  return {
    showPollListTour: true,
    showBillingTour: true,
    showFeedbackTour: true,
    showCreatePollTour: true,
    showCreateQATour: true,
    showCreateWordCloudTour: true,
    showRegularDetailsTour: true,
    showFeedbackDetailsTour: true,
    showPowerPointEmbedTour: true,
    showEngagementCreateStep1Tour: true,
    showEngagementCreateStep2Tour: true,
    showEngagementCreateStep3Tour: true
  };
};

export default {
  get: getTourModel
};
