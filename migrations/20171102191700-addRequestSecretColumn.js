'use strict';

module.exports = {
  up: function(queryInterface, Sequelize) {
    return [
      queryInterface.addColumn(
        'medium_tokens',
        'requestSecret',
        Sequelize.STRING
      ),
      queryInterface.addColumn(
        'medium_tokens',
        'requestToken',
        Sequelize.STRING
      ),
    ]
  },
  down: function(queryInterface, Sequelize) {
  }
};
