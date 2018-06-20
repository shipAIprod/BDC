'use strict';

module.exports = {
  up: function (queryInterface, Sequelize) {
    return queryInterface.addColumn(
      'poll_settings',
      'WEBCorrectOptionText',
      {
        type: Sequelize.STRING,
        allowNull: true
      }
    );
  },
  down: function (queryInterface, Sequelize) {}
};
