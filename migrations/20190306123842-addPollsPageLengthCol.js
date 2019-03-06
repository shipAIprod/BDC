'use strict';

module.exports = {
  up: function(queryInterface, Sequelize) {
    return queryInterface.addColumn(
      'user_settings',
      'pollsPageLength', {
        type: Sequelize.INTEGER,
        allowNull: false,
        defaultValue: 10
      }
    );
  },
  down: function(queryInterface, Sequelize) {}
};