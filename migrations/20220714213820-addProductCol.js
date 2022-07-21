'use strict';

module.exports = {
  up: (queryInterface, Sequelize) =>
    queryInterface.addColumn(
      'poll_settings',
      'product',
      {
        type: Sequelize.ENUM('engage', 'pollGroup'),
        defaultValue: 'engage'
      }
    ),
  down: (queryInterface, Sequelize) => {}
};
