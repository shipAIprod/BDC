'use strict';

module.exports = {
  up: (queryInterface, Sequelize) =>
    queryInterface.createTable('plan_medium_configs', {
      id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false
      },
      web: {
        type: Sequelize.BOOLEAN,
        allowNull: false
      },
      sms: {
        type: Sequelize.BOOLEAN,
        allowNull: false
      },
      twitter: {
        type: Sequelize.BOOLEAN,
        allowNull: false
      }
    }),
  down: (queryInterface, Sequelize) => {
  }
};
