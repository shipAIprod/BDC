'use strict';

module.exports = {
  up: function (queryInterface, Sequelize) {
    queryInterface.addColumn(
      'poll_settings',
      'generalLimit',
      {
        type: Sequelize.INTEGER,
        allowNull: false,
        defaultValue: -1
      }
    );
  },
  down: function (queryInterface, Sequelize) {}
};
