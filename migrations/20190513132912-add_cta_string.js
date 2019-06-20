'use strict';

module.exports = {
  up: (queryInterface, Sequelize) => {
    return queryInterface.addColumn(
        'user_settings',
        'ctaString',
        {
          type: Sequelize.STRING,
          allowNull: true
        }
      );
  },

  down: (queryInterface, Sequelize) => {
  }
};
