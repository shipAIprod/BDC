'use strict';

module.exports = {
  up: function (queryInterface, Sequelize) {
    return queryInterface.addColumn(
      'user_settings',
      'deactivatingDate',
      {
        type: Sequelize.DATE,
        allowNull: true
      }
    );
  },
  down: function (queryInterface, Sequelize) {}
};
