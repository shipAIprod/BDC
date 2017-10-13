'use strict';

module.exports = {
  up: function (queryInterface, Sequelize) {
    return [
      queryInterface.addColumn(
        'poll_settings',
        'WEBResultsEnabled',
        {
          type: Sequelize.BOOLEAN,
          defaultValue: true,
        }
      )
    ]
  },
  down: function (queryInterface, Sequelize) {}
};
