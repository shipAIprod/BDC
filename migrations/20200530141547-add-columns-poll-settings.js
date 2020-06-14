'use strict';

module.exports = {
  up: (queryInterface, Sequelize) =>
    Promise.all([
      queryInterface.addColumn(
        'poll_settings',
        'feedbackUpvotingEnabled',
        {
          type: Sequelize.BOOLEAN,
          allowNull: false,
          default: true
        }
      ),
      queryInterface.addColumn(
        'poll_settings',
        'feedbackModerationEnabled',
        {
          type: Sequelize.BOOLEAN,
          allowNull: false,
          default: false
        }
      ),
      queryInterface.addColumn(
        'poll_settings',
        'profanityFilterEnabled',
        {
          type: Sequelize.BOOLEAN,
          allowNull: false,
          default: false
        }
      )
    ]),

  down: (queryInterface, Sequelize) => {
  }
};