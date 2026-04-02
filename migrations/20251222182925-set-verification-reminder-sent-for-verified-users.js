'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    // Set verification_reminder_sent to true for all users who are already verified
    // If a user is verified, they don't need a reminder, so mark it as sent
    await queryInterface.sequelize.query(
      `UPDATE auth_user SET verification_reminder_sent = true WHERE verified = true AND (verification_reminder_sent IS NULL OR verification_reminder_sent = false)`,
      {
        type: Sequelize.QueryTypes.UPDATE
      }
    );
  },

  async down(queryInterface, Sequelize) {
    // Revert: Set verification_reminder_sent back to false for verified users
    // Note: This is a best-effort revert, as we can't perfectly track which users
    // were updated by this migration
    await queryInterface.sequelize.query(
      `UPDATE auth_user SET verification_reminder_sent = false WHERE verified = true AND verification_reminder_sent = true`,
      {
        type: Sequelize.QueryTypes.UPDATE
      }
    );
  }
};

