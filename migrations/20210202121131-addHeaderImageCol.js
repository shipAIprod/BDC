'use strict';

module.exports = {
  up: (queryInterface, Sequelize) => {
    return queryInterface.sequelize.query(`
      ALTER TABLE poll_settings
      ADD COLUMN WEBHeaderImageURI VARCHAR(255) DEFAULT NULL AFTER WEBBackgroundURI;`);
  },
  down: (queryInterface, Sequelize) => {
    return queryInterface.sequelize.query(`
      ALTER TABLE poll_settings
      DROP COLUMN WEBHeaderImageURI;`);
  }
};
