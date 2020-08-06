'use strict';

module.exports = {
  up: (queryInterface, Sequelize) =>
    queryInterface.addColumn(
      'poll_settings',
      'stayTunedTemplate',
      Sequelize.STRING
    ),

  down: (queryInterface, Sequelize) => {
  }
};
