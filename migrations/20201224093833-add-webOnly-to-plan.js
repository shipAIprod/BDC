'use strict';

module.exports = {
  up: (queryInterface, Sequelize) =>
    queryInterface.addColumn(
      'plans',
      'webOnly',
      Sequelize.INTEGER
    ),
  down: (queryInterface, Sequelize) => {
  }
};