'use strict';

module.exports = {
  up: (queryInterface, Sequelize) => {
    return queryInterface.sequelize.query(`
      ALTER TABLE poll_settings
      ADD COLUMN fontId VARCHAR(255) NOT NULL DEFAULT 'Open Sans' AFTER stayTunedBackground,
      ADD COLUMN fontProvider VARCHAR(255) NOT NULL DEFAULT 'google' AFTER fontId;`);
  },
  down: (queryInterface, Sequelize) => {
    return queryInterface.sequelize.query(`
      ALTER TABLE poll_settings
      DROP COLUMN fontProvider,
      DROP COLUMN fontId;`);
  }
};
