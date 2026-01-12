'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    // Check if onboarding_completed column exists before adding it
    const [columns] = await queryInterface.sequelize.query(
      `SHOW COLUMNS FROM auth_user LIKE 'onboarding_completed'`
    );

    if (columns.length === 0) {
      // Column doesn't exist, add it
      await queryInterface.addColumn('auth_user', 'onboarding_completed', {
        type: Sequelize.BOOLEAN,
        allowNull: false,
        defaultValue: false,
      });
      console.log('Added onboarding_completed column to auth_user table');
    } else {
      console.log('Column onboarding_completed already exists, skipping');
    }

    // Check if index exists before creating
    const [indexes] = await queryInterface.sequelize.query(
      `SHOW INDEX FROM auth_user WHERE Key_name = 'idx_auth_user_onboarding_completed'`
    );

    if (indexes.length === 0) {
      // Index doesn't exist, create it
      await queryInterface.addIndex('auth_user', ['onboarding_completed'], {
        name: 'idx_auth_user_onboarding_completed'
      });
      console.log('Created index idx_auth_user_onboarding_completed');
    } else {
      console.log('Index idx_auth_user_onboarding_completed already exists, skipping creation');
    }
  },

  async down(queryInterface, Sequelize) {
    // Check if index exists before removing
    const [indexes] = await queryInterface.sequelize.query(
      `SHOW INDEX FROM auth_user WHERE Key_name = 'idx_auth_user_onboarding_completed'`
    );

    if (indexes.length > 0) {
      await queryInterface.removeIndex('auth_user', 'idx_auth_user_onboarding_completed');
      console.log('Removed index idx_auth_user_onboarding_completed');
    } else {
      console.log('Index idx_auth_user_onboarding_completed does not exist, skipping removal');
    }

    // Check if column exists before removing
    const [columns] = await queryInterface.sequelize.query(
      `SHOW COLUMNS FROM auth_user LIKE 'onboarding_completed'`
    );

    if (columns.length > 0) {
      await queryInterface.removeColumn('auth_user', 'onboarding_completed');
      console.log('Removed onboarding_completed column from auth_user table');
    } else {
      console.log('Column onboarding_completed does not exist, skipping removal');
    }
  }
};

