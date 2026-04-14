'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.changeColumn('poll_settings', 'WEBAnswerFeedbackURL', {
      type: Sequelize.TEXT,
      allowNull: true,
    });
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.changeColumn('poll_settings', 'WEBAnswerFeedbackURL', {
      type: Sequelize.STRING,
      allowNull: true,
    });
  },
};
