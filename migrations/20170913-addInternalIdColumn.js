'use strict';

module.exports = {
  up: function(queryInterface, Sequelize) {
    return queryInterface.addColumn(
      'plans',
      'internalId',
      Sequelize.STRING
    );
  },
  down: function(queryInterface, Sequelize) {
  }
};
