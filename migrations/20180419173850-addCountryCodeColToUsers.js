'use strict';

module.exports = {
  up: function (queryInterface, Sequelize) {
    return [
      queryInterface.addColumn(
        'auth_user',
        'countryCode',
        {
          type: Sequelize.STRING,
          allowNull: true
        }
      )
    ];
  },
  down: function (queryInterface, Sequelize) {
    return [
      queryInterface.removeColumn(
        'auth_user',
        'countryCode',
        {
          type: Sequelize.STRING,
          allowNull: true
        }
      )
    ];
  }
};
