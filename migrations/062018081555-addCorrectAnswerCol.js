'use strict';

module.exports = {
  up: function (queryInterface, Sequelize) {
    return queryInterface.addColumn(
      'poll_settings',
      'WEBCorrectAnswerText',
      {
        type: Sequelize.STRING,
        allowNull: true
      }
    );
  },
  down: function (queryInterface, Sequelize) {}
};
