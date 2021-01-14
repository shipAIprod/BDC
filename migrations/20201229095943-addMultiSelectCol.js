'use strict';

module.exports = {
  up: (queryInterface, Sequelize) => {
    return queryInterface.sequelize.query(`
      ALTER TABLE poll_settings
      ADD COLUMN WEBMultiSelect TINYINT(1) NOT NULL DEFAULT 0 AFTER WEBIsHorizontal;`);
  },
  down: (queryInterface, Sequelize) => {
    return queryInterface.sequelize.query(`
      ALTER TABLE poll_settings
      DROP COLUMN WEBMultiSelect;`);
  }
};
