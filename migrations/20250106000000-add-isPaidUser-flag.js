'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    // Add isPaidUser column to auth_user table
    await queryInterface.addColumn('auth_user', 'isPaidUser', {
      type: Sequelize.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    });

    // Create index for better performance on paid user queries
    await queryInterface.addIndex('auth_user', ['isPaidUser'], {
      name: 'idx_auth_user_isPaidUser'
    });
  },

  async down(queryInterface, Sequelize) {
    // Remove index first
    await queryInterface.removeIndex('auth_user', 'idx_auth_user_isPaidUser');

    // Remove column
    await queryInterface.removeColumn('auth_user', 'isPaidUser');
  }
};
