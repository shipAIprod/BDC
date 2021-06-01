'use strict';

module.exports = {
  up: (queryInterface, Sequelize) =>
    queryInterface.addColumn(
      'poll_settings',
      'presentationBackground',
      {
        type: Sequelize.STRING,
        allowNull: true
      }
    ),
  down: (queryInterface, Sequelize) => {
  }
};
