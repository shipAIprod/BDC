'use strict';

module.exports = {
  up: function (queryInterface, Sequelize) {
    return Promise.all([
      queryInterface.addColumn(
        'auth_user',
        'countryCode',
        {
          type: Sequelize.STRING,
          allowNull: true
        }
      )
    ]);
  },
  down: function (queryInterface, Sequelize) {
    return Promise.all([
      queryInterface.removeColumn(
        'auth_user',
        'countryCode',
        {
          type: Sequelize.STRING,
          allowNull: true
        }
      )
    ]);
  }
};
