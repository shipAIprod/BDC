'use strict';

module.exports = {
  up: function (queryInterface, Sequelize) {
    return [
      queryInterface.addColumn(
        'poll_settings',
        'WEBShowCorrectOption',
        {
          type: Sequelize.BOOLEAN,
          defaultValue: false,
        }
      )
    ]
  },
  down: function (queryInterface, Sequelize) {}
};
