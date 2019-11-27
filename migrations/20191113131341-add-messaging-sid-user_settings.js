'use strict';

module.exports = {
  up: (queryInterface, Sequelize) => {
    return queryInterface.addColumn(
      'user_settings',
      'messagingSid',
      {
        type: Sequelize.STRING,
        allowNull: true
      }
    )
  },
  down: (queryInterface, Sequelize) => {}
};
