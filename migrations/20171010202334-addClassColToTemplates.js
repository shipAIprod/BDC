'use strict';

module.exports = {
  up: function (queryInterface, Sequelize) {
    queryInterface.addColumn(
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
