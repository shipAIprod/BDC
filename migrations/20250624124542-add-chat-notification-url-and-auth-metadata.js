'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.addColumn('auth_user', 'chatNotificationUrl', {
      type: Sequelize.TEXT,
      allowNull: true,
    });

    await queryInterface.addColumn('auth_user', 'chatAuthenticationMetadata', {
      type: Sequelize.JSON,
      allowNull: true,
    });
  },
  down: async (queryInterface, Sequelize) => {
    await queryInterface.removeColumn('auth_user', 'chatNotificationUrl');
    await queryInterface.removeColumn('auth_user', 'chatAuthenticationMetadata');
  },
};
