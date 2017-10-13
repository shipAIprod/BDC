'use strict';

module.exports = {
  up: function (queryInterface, Sequelize) {
    return [
      queryInterface.addColumn(
        'poll_settings',
        'WEBCorrectOptionId',
        {
          type: Sequelize.INTEGER,
          allowNull: true
        }
      ),
      queryInterface.addColumn(
        'poll_settings',
        'WEBCorrectOptionPoints',
        {
          type: Sequelize.INTEGER,
          allowNull: true
        }
      ),
    ]
  },
  down: function (queryInterface, Sequelize) {}
};
