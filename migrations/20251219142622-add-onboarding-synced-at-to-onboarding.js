'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    // Check if onboarding_synced_at column exists before adding it
    const [results] = await queryInterface.sequelize.query(
      `SHOW COLUMNS FROM onboarding LIKE 'onboarding_synced_at'`
    );

    if (results.length === 0) {
      // Column doesn't exist, add it
      await queryInterface.addColumn('onboarding', 'onboarding_synced_at', {
        type: Sequelize.DATE,
        allowNull: true,
        defaultValue: null,
      });
      console.log('Added onboarding_synced_at column to onboarding table');
    } else {
      console.log('Column onboarding_synced_at already exists, skipping');
    }
  },

  async down(queryInterface, Sequelize) {
    // Check if column exists before removing
    const [results] = await queryInterface.sequelize.query(
      `SHOW COLUMNS FROM onboarding LIKE 'onboarding_synced_at'`
    );

    if (results.length > 0) {
      // Column exists, remove it
      await queryInterface.removeColumn('onboarding', 'onboarding_synced_at');
      console.log('Removed onboarding_synced_at column from onboarding table');
    } else {
      console.log('Column onboarding_synced_at does not exist, skipping rollback');
    }
  }
};

