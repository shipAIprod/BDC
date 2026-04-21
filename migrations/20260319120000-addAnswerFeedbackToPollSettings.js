'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.addColumn('poll_settings', 'WEBAnswerFeedbackEnabled', {
      type: Sequelize.BOOLEAN,
      defaultValue: false,
      allowNull: true,
    });

    await queryInterface.addColumn('poll_settings', 'WEBCorrectAnswerFeedback', {
      type: Sequelize.STRING,
      allowNull: true,
    });

    await queryInterface.addColumn('poll_settings', 'WEBIncorrectAnswerFeedback', {
      type: Sequelize.STRING,
      allowNull: true,
    });

    await queryInterface.addColumn('poll_settings', 'WEBAnswerFeedbackURL', {
      type: Sequelize.STRING,
      allowNull: true,
    });

    await queryInterface.addColumn('poll_settings', 'WEBAnswerFeedbackURLLabel', {
      type: Sequelize.STRING,
      allowNull: true,
    });
  },

  down: async (queryInterface) => {
    await queryInterface.removeColumn('poll_settings', 'WEBAnswerFeedbackEnabled');
    await queryInterface.removeColumn('poll_settings', 'WEBCorrectAnswerFeedback');
    await queryInterface.removeColumn('poll_settings', 'WEBIncorrectAnswerFeedback');
    await queryInterface.removeColumn('poll_settings', 'WEBAnswerFeedbackURL');
    await queryInterface.removeColumn('poll_settings', 'WEBAnswerFeedbackURLLabel');
  },
};
