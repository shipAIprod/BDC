'use strict';

module.exports = {
  up: function (queryInterface, Sequelize) {
	queryInterface.renameColumn('poll_settings', 'webEnabled', 'cmsEnabled')

	queryInterface.renameColumn('poll_settings', 'webVotingLimit', 'cmsVotingLimit')
  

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
