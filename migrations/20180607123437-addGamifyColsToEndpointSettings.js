'use strict';

module.exports = {
  up: function (queryInterface, Sequelize) {
    return [
      queryInterface.addColumn(
        'endpoint_settings',
        'loginTemplate',
        {
          type: Sequelize.STRING,
          allowNull: true
        }
      ),
      queryInterface.addColumn(
        'endpoint_settings',
        'leaderboardTemplate',
        {
          type: Sequelize.STRING,
          allowNull: true
        }
      ),
      queryInterface.addColumn(
        'endpoint_settings',
        'leaderboardEnabled',
        {
          type: Sequelize.STRING,
          allowNull: true
        }
      ),
      queryInterface.addColumn(
        'endpoint_settings',
        'gameName',
        {
          type: Sequelize.STRING,
          allowNull: true
        }
      ),
      queryInterface.addColumn(
        'endpoint_settings',
        'logo',
        {
          type: Sequelize.STRING,
          allowNull: true
        }
      ),
      queryInterface.addColumn(
        'endpoint_settings',
        'canGamify',
        {
          type: Sequelize.STRING,
          allowNull: true
        }
      ),
    ];
  },
  down: function (queryInterface, Sequelize) {}
};
