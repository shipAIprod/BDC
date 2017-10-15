'use strict';

module.exports = {
  up: function (queryInterface, Sequelize) {

	queryInterface.bulkInsert('features',
        [{name : 'smsVoting', displayName: 'SMS & Web Voting'},
          {name : 'unlimitedPolls', displayName: 'Unlimited Polls for 30 Days'},
          // {name : 'EventBranding', displayName: 'Event branding'},
          {name : 'phoneSupport', displayName: 'Phone Support'},
          {name : 'apiAccess', displayName: 'API Access'}
        ]);
    /*
      Add altering commands here.
      Return a promise to correctly handle asynchronicity.

      Example:
      return queryInterface.createTable('users', { id: Sequelize.INTEGER });
    */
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
