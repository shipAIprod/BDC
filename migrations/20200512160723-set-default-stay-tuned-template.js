'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) =>
    queryInterface.sequelize.query(
      'UPDATE `poll_settings` SET `stayTunedTemplate` = "rainbow" WHERE `WEBOnPollClosing` = "tuned";'
    ),

  down: (queryInterface, Sequelize) => {
  }
};
