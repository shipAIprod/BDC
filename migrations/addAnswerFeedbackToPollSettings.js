import Sequelize from 'sequelize';
import database from '../src/lib/database.js';

const queryInterface = database.getQueryInterface();

export const up = async () => {
  await queryInterface.addColumn('poll_settings', 'WEBAnswerFeedbackEnabled', {
    type: Sequelize.BOOLEAN,
    defaultValue: false,
    allowNull: true
  });
  await queryInterface.addColumn('poll_settings', 'WEBCorrectAnswerFeedback', {
    type: Sequelize.STRING,
    allowNull: true
  });
  await queryInterface.addColumn('poll_settings', 'WEBIncorrectAnswerFeedback', {
    type: Sequelize.STRING,
    allowNull: true
  });
  await queryInterface.addColumn('poll_settings', 'WEBAnswerFeedbackURL', {
    type: Sequelize.STRING,
    allowNull: true
  });
  await queryInterface.addColumn('poll_settings', 'WEBAnswerFeedbackURLLabel', {
    type: Sequelize.STRING,
    allowNull: true
  });
};

export const down = async () => {
  await queryInterface.removeColumn('poll_settings', 'WEBAnswerFeedbackEnabled');
  await queryInterface.removeColumn('poll_settings', 'WEBCorrectAnswerFeedback');
  await queryInterface.removeColumn('poll_settings', 'WEBIncorrectAnswerFeedback');
  await queryInterface.removeColumn('poll_settings', 'WEBAnswerFeedbackURL');
  await queryInterface.removeColumn('poll_settings', 'WEBAnswerFeedbackURLLabel');
};
