'use strict';

module.exports = {
  up: (queryInterface, Sequelize) =>
    queryInterface.addColumn(
      'auth_user',
      'source',
      {
        type: Sequelize.STRING,
        allowNull: true
      }
    ),

  down: (queryInterface, Sequelize) =>
    queryInterface.removeColumn(
      'auth_user',
      'source'
    )
};