'use strict';

module.exports = {
  up: function (queryInterface, Sequelize) {
    return queryInterface.addColumn(
      'polls',
      'type',
      {
        type: Sequelize.ENUM('poll', 'qa', 'wordCloud'),
        defaultValue: 'poll'
      }

    );
  },

  down: function (queryInterface, Sequelize) {
    /*
      Add reverting commands here.
      Return a promise to correctly handle asynchronicity.

      Example:
      return queryInterface.dropTable('users');
    */
  }
};
