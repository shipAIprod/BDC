'use strict';

module.exports = {
  up: (queryInterface, Sequelize) => {
    return queryInterface.sequelize.query(`
      ALTER TABLE poll_settings
      ADD COLUMN WEBStayTunedBackgroundURI VARCHAR(255) NULL AFTER WEBBackgroundURI;`);
  },
  down: (queryInterface, Sequelize) => {
    return queryInterface.sequelize.query(`
      ALTER TABLE poll_settings
      DROP COLUMN WEBStayTunedBackgroundURI;`);
  }
};
