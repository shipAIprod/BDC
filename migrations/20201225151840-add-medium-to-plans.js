'use strict';

module.exports = {
  up: (queryInterface, Sequelize) =>
    queryInterface.addColumn(
      'plans',
      'mediumId',
      {
        type: Sequelize.INTEGER,
        allowNull: false,
        defaultValue: 2
      }
    ),
  down: (queryInterface, Sequelize) => {
  }
};
