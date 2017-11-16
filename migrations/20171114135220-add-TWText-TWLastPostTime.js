'use strict';

module.exports = {
  up: function (queryInterface, Sequelize) {
    return [
      queryInterface.addColumn(
        'poll_settings',
        'TWText',
        {
          type: Sequelize.STRING(280),
          allowNull: true
        }
      ),
      queryInterface.addColumn(
        'poll_settings',
        'TWLastPostDateTime',
        {
          type: Sequelize.DATE
        }
      )
    ]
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
