'use strict';

module.exports = {
  up: (queryInterface, Sequelize) =>
    queryInterface.createTable('appsumo_codes', {
      id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true
      },
      redeemingUserId: {
        type: Sequelize.INTEGER,
        allowNull: true,
        references: {
          model: 'auth_user',
          key: 'userId'
        }
      },
      code: {
        type: Sequelize.STRING,
        allowNull: false,
        unique: true
      },
      updatedAt: Sequelize.DATE,
      createdAt: Sequelize.DATE
    }),

  down: (queryInterface, Sequelize) =>
    queryInterface.dropTable('appsumo_codes')
};
