'use strict';

module.exports = {
  up: (queryInterface, Sequelize) =>
  queryInterface.createTable('appsumo_plans', {
    id: {
      type: Sequelize.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    name: {
      type: Sequelize.STRING,
      allowNull: false,
      unique: true
    },
    numCodes: {
      type: Sequelize.INTEGER,
      allowNull: false
    },
    numUsers: {
      type: Sequelize.INTEGER,
      allowNull: false
    },
    responses: {
      type: Sequelize.INTEGER,
      allowNull: false
    },
    price: {
      type: Sequelize.INTEGER,
      allowNull: false
    },
    updatedAt: Sequelize.DATE,
    createdAt: Sequelize.DATE
  }),

  down: (queryInterface, Sequelize) =>
    queryInterface.dropTable('appsumo_plans')
};
