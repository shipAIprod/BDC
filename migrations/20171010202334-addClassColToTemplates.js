'use strict';

module.exports = {
  up: function (queryInterface, Sequelize) {
    return queryInterface.addColumn(
      'templates',
      'class',
      {
        type: Sequelize.STRING,
        defaultValue: 'list',
      }
    );
  },
  down: function (queryInterface, Sequelize) {
  }
};
