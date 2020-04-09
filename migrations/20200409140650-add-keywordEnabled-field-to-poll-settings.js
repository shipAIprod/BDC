'use strict';

module.exports = {
  up: (queryInterface, Sequelize) =>
    queryInterface.addColumn(
      'poll_settings',
      'keywordsEnabled',
      Sequelize.BOOLEAN
    ),
  down: (queryInterface, Sequelize) => {}
};
