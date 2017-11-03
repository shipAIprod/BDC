'use strict';

module.exports = {
  up: function (queryInterface, Sequelize) {
    return queryInterface.addColumn(
      'poll_options',
      'TWHashtag',
      {
        type: Sequelize.STRING
      }
    );
  },
  down: function (queryInterface, Sequelize) {
  }
};
