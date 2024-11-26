'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.sequelize.query(` 
      UPDATE user_tours SET tour = '
      {"showPollListTour":false,"showBillingTour":false,"showFeedbackTour":false,
      "showCreatePollTour":false,"showCreateQATour":false,"showCreateWordCloudTour":true,
      "showRegularDetailsTour":false,"showFeedbackDetailsTour":false,
      "showPowerPointEmbedTour":true,"showEngagementCreateStep1Tour":true,
      "showEngagementCreateStep2Tour":true,"showEngagementCreateStep3Tour":true}'
    `);
  },

  async down (queryInterface, Sequelize) {
    /**
     * Add reverting commands here.
     *
     * Example:
     * await queryInterface.dropTable('users');
     */
  }
};
