'use strict';

module.exports = {
  up: function(queryInterface, Sequelize) {
    return Promise.all([
      queryInterface.addColumn('poll_settings', 'WEBAnswerFeedbackEnabled', {
        type: Sequelize.BOOLEAN,
        defaultValue: false,
        allowNull: true
      }),
      queryInterface.addColumn('poll_settings', 'WEBCorrectAnswerFeedback', {
        type: Sequelize.STRING,
        allowNull: true
      }),
      queryInterface.addColumn('poll_settings', 'WEBIncorrectAnswerFeedback', {
        type: Sequelize.STRING,
        allowNull: true
      }),
      queryInterface.addColumn('poll_settings', 'WEBAnswerFeedbackURL', {
        type: Sequelize.STRING,
        allowNull: true
      }),
      queryInterface.addColumn('poll_settings', 'WEBAnswerFeedbackURLLabel', {
        type: Sequelize.STRING,
        allowNull: true
      })
    ]);
  },
  down: function(queryInterface, Sequelize) {
    return Promise.all([
      queryInterface.removeColumn('poll_settings', 'WEBAnswerFeedbackEnabled'),
      queryInterface.removeColumn('poll_settings', 'WEBCorrectAnswerFeedback'),
      queryInterface.removeColumn('poll_settings', 'WEBIncorrectAnswerFeedback'),
      queryInterface.removeColumn('poll_settings', 'WEBAnswerFeedbackURL'),
      queryInterface.removeColumn('poll_settings', 'WEBAnswerFeedbackURLLabel')
    ]);
  }
};
