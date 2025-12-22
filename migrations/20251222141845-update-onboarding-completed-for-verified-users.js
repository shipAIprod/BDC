'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    // Update onboarding_completed to true for all users where verified is true
    await queryInterface.sequelize.query(
      `UPDATE auth_user SET onboarding_completed = true WHERE verified = true AND onboarding_completed = false`,
      {
        type: Sequelize.QueryTypes.UPDATE
      }
    );
  },

  async down(queryInterface, Sequelize) {
    // Revert: Set onboarding_completed back to false for users that were updated
    // Note: This is a best-effort revert, as we can't perfectly track which users
    // were updated by this migration
    await queryInterface.sequelize.query(
      `UPDATE auth_user SET onboarding_completed = false WHERE verified = true AND onboarding_completed = true`,
      {
        type: Sequelize.QueryTypes.UPDATE
      }
    );
  }
};

