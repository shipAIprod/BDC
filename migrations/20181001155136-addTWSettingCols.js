'use strict';

module.exports = {
  up: function (queryInterface, Sequelize) {
    return Promise.all([
      queryInterface.addColumn(
        'poll_settings',
        'TWPollType',
        {
          type: Sequelize.STRING,
          allowNull: false,
          defaultValue: 'hashTag'
        }
      ),
      queryInterface.addColumn(
        'poll_settings',
        'TWPostId',
        {
          type: Sequelize.STRING,
          allowNull: true,
        }
      ),
      queryInterface.addColumn(
        'medium_tokens',
        'externalUserId',
        {
          type: Sequelize.STRING,
          allowNull: true,
        }
      )
    ]);
  },
  down: function (queryInterface, Sequelize) {}
};
