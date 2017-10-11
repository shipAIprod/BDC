'use strict';

module.exports = {
  up: function (queryInterface, Sequelize) {
    queryInterface.addColumn(
      'templates',
      'hidden',
      {
        type: Sequelize.BOOLEAN,
        defaultValue: false,
      }
    );
  },
  down: function (queryInterface, Sequelize) {
  }
};
