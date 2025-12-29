'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    // Add onboarding_completed column to auth_user table
    await queryInterface.addColumn('auth_user', 'onboarding_completed', {
      type: Sequelize.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    });

    // Create index for better performance on onboarding queries
    await queryInterface.addIndex('auth_user', ['onboarding_completed'], {
      name: 'idx_auth_user_onboarding_completed'
    });
  },

  async down(queryInterface, Sequelize) {
    // Remove index first
    await queryInterface.removeIndex('auth_user', 'idx_auth_user_onboarding_completed');

    // Remove column
    await queryInterface.removeColumn('auth_user', 'onboarding_completed');
  }
};

