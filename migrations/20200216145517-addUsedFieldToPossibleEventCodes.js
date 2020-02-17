'use strict';

module.exports = {
  up: (queryInterface, Sequelize) =>
    queryInterface.addColumn(
      'possible_event_codes',
      'used',
      Sequelize.BOOLEAN
    ),
  down: (queryInterface, Sequelize) => {}
};
