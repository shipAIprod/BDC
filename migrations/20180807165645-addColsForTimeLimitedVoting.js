'use strict';

module.exports = {
  up: function (queryInterface, Sequelize) {
    return Promise.all([
      queryInterface.addColumn(
        'poll_settings',
        'generalLimitPeriod',
        {
          type: Sequelize.STRING,
          allowNull: false,
          defaultValue: 'year'
        }
      ),
      queryInterface.addColumn(
        'user_settings',
        'timeZone',
        {
          type: Sequelize.STRING,
          allowNull: false,
          defaultValue: 'UTC'
        }
      ),
    ]);
  },
  down: function (queryInterface, Sequelize) {}
};
