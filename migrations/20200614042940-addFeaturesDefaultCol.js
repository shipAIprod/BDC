'use strict';

module.exports = {
  up: (queryInterface, Sequelize) =>
    queryInterface.addColumn(
      'features',
      'default',
      {
        type: Sequelize.BOOLEAN,
        allowNull: false,
        defaultValue: false
      }
    )
    .then(() =>
      queryInterface.sequelize.query("update features set `default` = 1 WHERE name IN ('audienceQa', 'feedbackUpvotingEnabled', 'feedbackModerationEnabled', 'anonymityEnabled', 'profanityFilterEnabled')")
    ),
  down: (queryInterface, Sequelize) => {}
};
