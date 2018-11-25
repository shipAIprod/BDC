'use strict';

module.exports = {
  up: function(queryInterface, Sequelize) {
    return queryInterface.sequelize.query("ALTER TABLE `endpoint_settings` CHANGE COLUMN `requireLogin` `gamify` TINYINT(1) NULL DEFAULT 0");
  },
  down: function (queryInterface, Sequelize) {}
};