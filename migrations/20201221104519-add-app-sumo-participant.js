'use strict';

module.exports = {
  up: (queryInterface, Sequelize) =>
    queryInterface.addColumn(
      'appsumo_plans',
      'participants',
      {
        type: Sequelize.INTEGER,
        allowNull: false
      }
    ),

  down: (queryInterface, Sequelize) => {
  }
};
