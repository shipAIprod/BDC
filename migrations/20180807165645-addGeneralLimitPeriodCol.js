'use strict';

module.exports = {
  up: function (queryInterface, Sequelize) {
    return queryInterface.addColumn(
      'poll_settings',
      'generalLimitPeriod',
      {
        type: Sequelize.STRING,
        allowNull: false,
        defaultValue: 'year'
      }
    );
  },
  down: function (queryInterface, Sequelize) {}
};
