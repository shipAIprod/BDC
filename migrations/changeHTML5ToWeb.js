'use strict';

module.exports = {
  up: function (queryInterface, Sequelize) {
	queryInterface.renameColumn('poll_settings', 'html5VotingEnabled', 'WEBVotingEnabled');

	queryInterface.renameColumn('poll_settings', 'html5TemplateName', 'WEBTemplateName');

	queryInterface.renameColumn('poll_settings', 'html5BackgroundName', 'WEBBackgroundName');

	queryInterface.renameColumn('poll_settings', 'html5OnPollClosing', 'WEBOnPollClosing');

	queryInterface.renameColumn('poll_settings', 'html5WidgetVoting', 'WEBWidgetVoting');

	queryInterface.renameColumn('poll_settings', 'html5StoryLinkURL', 'WEBStoryLinkURL');

	queryInterface.renameColumn('poll_settings', 'html5StoryLinkText', 'WEBStoryLinkText');

	queryInterface.renameColumn('poll_settings', 'html5StoryLinkImage', 'WEBStoryLinkImage');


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
