'use strict';

module.exports = {
  up: function (queryInterface, Sequelize) {
	queryInterface.addColumn(
          'user_settings',
          'phoneSID',
          Sequelize.STRING
        );
   	queryInterface.addColumn(
          'user_settings',
          'activatingDate',
	  Sequelize.DATE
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
