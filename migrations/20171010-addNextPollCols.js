'use strict';

module.exports = {
  up: function (queryInterface, Sequelize) {
    return [
      queryInterface.addColumn(
        'poll_settings',
        'WEBNextPollButtonTitle',
        {
          type: Sequelize.STRING,
          allowNull: false
        }
      ),
      queryInterface.addColumn(
        'poll_settings',
        'WEBNextPollQuestion',
        {
          type: Sequelize.STRING,
          allowNull: false,
        }
      )
    ]
  },
  down: function (queryInterface, Sequelize) {}
};
