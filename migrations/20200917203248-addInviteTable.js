'use strict';

module.exports = {
  up: (queryInterface, Sequelize) =>
    queryInterface.createTable('invites', {
      id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true
      },
      userId: {
        type: Sequelize.INTEGER,
        allowNull: false
      },
      externalEmail: {
        type: Sequelize.STRING,
        allowNull: false
      },
      token: {
        type: Sequelize.STRING,
        allowNull: false,
        unique: true
      },
      isDeleted: {
        type: Sequelize.BOOLEAN,
        allowNull: false,
        defaultValue: false
      },
      invitedUserId: {
        type: Sequelize.INTEGER,
        references: {
          model: 'auth_user',
          key: 'userId'
        }
      },
      updatedAt: Sequelize.DATE,
      createdAt: Sequelize.DATE
    }),

  down: (queryInterface, Sequelize) =>
    queryInterface.dropTable('invites')
};
