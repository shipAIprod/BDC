'use strict';

module.exports = {
  up: (queryInterface, Sequelize) => queryInterface.addColumn(
    'poll_settings',
    'stayTunedBackground',
    Sequelize.STRING
  ),

  down: (queryInterface, Sequelize) => {
  }
};
