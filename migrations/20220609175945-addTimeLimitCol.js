'use strict';

module.exports = {
  up: function (queryInterface, Sequelize) {
    return [
      queryInterface.addColumn(
        'poll_settings',
        'WEBTimeLimit',
        {
          type: Sequelize.INTEGER,
          defaultValue: -1,
        }
      )
    ];
  },
  down: function (queryInterface, Sequelize) {}
};
