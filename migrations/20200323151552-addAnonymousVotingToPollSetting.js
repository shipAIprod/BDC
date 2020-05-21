'use strict';

module.exports = {
  up: (queryInterface, Sequelize) =>
    queryInterface.addColumn(
      'poll_settings',
      'anonymousVoting',
      Sequelize.BOOLEAN
    ),
  down: (queryInterface, Sequelize) => {}
};
