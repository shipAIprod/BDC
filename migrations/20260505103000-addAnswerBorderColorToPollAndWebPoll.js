'use strict';

module.exports = {
  up: (queryInterface, Sequelize) =>
    queryInterface.sequelize.query(`
      ALTER TABLE poll_settings
      ADD COLUMN answerBorderColor VARCHAR(255) NOT NULL DEFAULT '#FFFFFF' AFTER answerBackgroundColor;
    `).then(() =>
      queryInterface.sequelize.query(`
      ALTER TABLE web_poll
      ADD COLUMN answerBorderColor VARCHAR(255) NULL AFTER answerBackgroundColor;
    `)),
  down: (queryInterface, Sequelize) =>
    queryInterface.sequelize.query(`
      ALTER TABLE poll_settings
      DROP COLUMN answerBorderColor;
    `).then(() =>
      queryInterface.sequelize.query(`
      ALTER TABLE web_poll
      DROP COLUMN answerBorderColor;
    `))
};
