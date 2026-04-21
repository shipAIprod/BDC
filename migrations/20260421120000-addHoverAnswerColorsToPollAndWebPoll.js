'use strict';

module.exports = {
  up: (queryInterface, Sequelize) =>
    queryInterface.sequelize.query(`
      ALTER TABLE poll_settings
      ADD COLUMN hoverAnswerBackgroundColor VARCHAR(255) NULL AFTER answerTextColor,
      ADD COLUMN hoverAnswerTextColor VARCHAR(255) NULL AFTER hoverAnswerBackgroundColor;
    `).then(() =>
      queryInterface.sequelize.query(`
      ALTER TABLE web_poll
      ADD COLUMN hoverAnswerBackgroundColor VARCHAR(255) NULL AFTER answerTextColor,
      ADD COLUMN hoverAnswerTextColor VARCHAR(255) NULL AFTER hoverAnswerBackgroundColor;
    `)),
  down: (queryInterface, Sequelize) =>
    queryInterface.sequelize.query(`
      ALTER TABLE poll_settings
      DROP COLUMN hoverAnswerBackgroundColor,
      DROP COLUMN hoverAnswerTextColor;
    `).then(() =>
      queryInterface.sequelize.query(`
      ALTER TABLE web_poll
      DROP COLUMN hoverAnswerBackgroundColor,
      DROP COLUMN hoverAnswerTextColor;
    `))
};
