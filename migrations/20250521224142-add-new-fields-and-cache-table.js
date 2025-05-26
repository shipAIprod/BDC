'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    // Add codeHash to chat_guests table
    await queryInterface.addColumn('chat_guests', 'codeHash', {
      type: Sequelize.STRING,
      allowNull: true,
    });

    // Add serviceSid to user table
    await queryInterface.addColumn('auth_user', 'serviceSid', {
      type: Sequelize.STRING,
      allowNull: true,
    });

    // Create db-cache table
    await queryInterface.createTable('db-cache', {
      cacheId: {
        type: Sequelize.STRING,
        primaryKey: true,
      },
      cacheVersion: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        defaultValue: 0,
      },
      data: {
        type: Sequelize.JSON,
        allowNull: false,
      },
      createdAt: {
        type: Sequelize.DATE,
        allowNull: false,
      },
      expires: {
        type: Sequelize.DATE,
        allowNull: false,
      },
    });
  },

  down: async (queryInterface, Sequelize) => {
    // Remove codeHash from chat_guests table
    await queryInterface.removeColumn('chat_guests', 'codeHash');

    // Remove serviceSid from user table
    await queryInterface.removeColumn('auth_user', 'serviceSid');

    // Drop db-cache table
    await queryInterface.dropTable('db-cache');
  },
};
