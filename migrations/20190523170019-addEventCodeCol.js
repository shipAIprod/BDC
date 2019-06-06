'use strict';

module.exports = {
  up: function (queryInterface, Sequelize) {
    return queryInterface.addColumn(
      'auth_user',
      'eventCode',
      {
        type: Sequelize.STRING,
        unique: true,
        allowNull: true
      }
    );
  },
  down: function (queryInterface, Sequelize) {}
};