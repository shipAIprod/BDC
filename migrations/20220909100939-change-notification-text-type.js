'use strict';

module.exports = {
  up: (queryInterface, Sequelize) => {
    return queryInterface.changeColumn(
      'notifications',
      'text',
      {
        type: Sequelize.TEXT,
        allowNull: true
      }
    );
  },

  down: (queryInterface, Sequelize) => {
  }
};
