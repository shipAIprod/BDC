'use strict';

module.exports = {
  up: (queryInterface, Sequelize) => {
    return queryInterface.sequelize.query(`
      ALTER TABLE poll_settings
      ADD COLUMN questionTextColor VARCHAR(255) NOT NULL DEFAULT '#FFFFFF' AFTER fontId,
      ADD COLUMN answerBackgroundColor VARCHAR(255) NOT NULL DEFAULT '#FFFFFF' AFTER questionTextColor,
      ADD COLUMN answerTextColor VARCHAR(255) NOT NULL DEFAULT '#FFFFFF' AFTER answerBackgroundColor;`);
  },
  down: (queryInterface, Sequelize) => {
    return queryInterface.sequelize.query(`
      ALTER TABLE poll_settings
      DROP COLUMN questionTextColor,
      DROP COLUMN answerBackgroundColor,
      DROP COLUMN answerTextColor;`);
  }
};
