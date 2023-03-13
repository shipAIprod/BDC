'use strict';

module.exports = {
  up: (queryInterface, Sequelize) =>
    queryInterface.addColumn(
      'poll_settings',
      'isPrivate',
      {
        type: Sequelize.BOOLEAN,
        defaultValue: false,
      }
    ),
  down: (queryInterface, Sequelize) => {}
};