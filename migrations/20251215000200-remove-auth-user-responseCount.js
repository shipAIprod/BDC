'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    // Remove legacy responseCount column from auth_user
    const tableDefinition = await queryInterface.describeTable('auth_user');

    if (tableDefinition.responseCount) {
      await queryInterface.removeColumn('auth_user', 'responseCount');
    }
  },

  async down(queryInterface, Sequelize) {
    // Restore responseCount column if needed (without any special defaults)
    const tableDefinition = await queryInterface.describeTable('auth_user');

    if (!tableDefinition.responseCount) {
      await queryInterface.addColumn('auth_user', 'responseCount', {
        type: Sequelize.INTEGER,
        allowNull: true,
        defaultValue: null,
      });
    }
  },
};


