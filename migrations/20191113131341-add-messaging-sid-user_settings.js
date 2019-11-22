'use strict';

module.exports = {
  up: (queryInterface, Sequelize) => {
    return Promise.all([
      queryInterface.addColumn(
        'user_settings',
        'messagingSid',
        {
          type: Sequelize.STRING,
          allowNull: true
        }
      ),
    ]);
  },

  down: (queryInterface, Sequelize) => {}
};
