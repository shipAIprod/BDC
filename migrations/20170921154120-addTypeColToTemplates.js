'use strict';

module.exports = {
  up: function (queryInterface, Sequelize) {
    queryInterface.addColumn(
      'templates',
      'type',
      {
        type: Sequelize.STRING,
        defaultValue: 'list',
        allowNull: false
      }
    );
  },
  down: function (queryInterface, Sequelize) {
  }
};
