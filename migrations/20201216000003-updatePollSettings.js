'use strict';

module.exports = {
  up: (queryInterface, Sequelize) => {
    return queryInterface.sequelize.query(`
      ALTER TABLE poll_settings
      ADD COLUMN cornerStyle VARCHAR(255) NOT NULL DEFAULT 'round' AFTER answerTextColor;`);
  },
  down: (queryInterface, Sequelize) => {
    return queryInterface.sequelize.query(`
      ALTER TABLE poll_settings
      DROP COLUMN cornerStyle;`);
  }
};
