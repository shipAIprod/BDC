'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    // Add verification_reminder_sent column to auth_user table
    await queryInterface.addColumn('auth_user', 'verification_reminder_sent', {
      type: Sequelize.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    });

    // Create index for better performance on reminder queries
    await queryInterface.addIndex('auth_user', ['verification_reminder_sent', 'verified', 'date_created'], {
      name: 'idx_auth_user_verification_reminder'
    });
  },

  async down(queryInterface, Sequelize) {
    // Remove index first
    await queryInterface.removeIndex('auth_user', 'idx_auth_user_verification_reminder');

    // Remove column
    await queryInterface.removeColumn('auth_user', 'verification_reminder_sent');
  }
};

