'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    // Add onboarding_synced_at column to onboarding table
    await queryInterface.addColumn('onboarding', 'onboarding_synced_at', {
      type: Sequelize.DATE,
      allowNull: true,
      defaultValue: null,
    });
  },

  async down(queryInterface, Sequelize) {
    // Remove column
    await queryInterface.removeColumn('onboarding', 'onboarding_synced_at');
  }
};

