'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => 
    Promise.all([
      queryInterface.sequelize.query('UPDATE `poll_settings` SET `stayTunedTemplate` = "party" WHERE `stayTunedTemplate` = "yellow";'),
      queryInterface.sequelize.query('UPDATE `poll_settings` SET `stayTunedTemplate` = "spectrum" WHERE `stayTunedTemplate` = "rainbow";'),
      queryInterface.sequelize.query('UPDATE `poll_settings` SET `stayTunedTemplate` = "orange" WHERE `stayTunedTemplate` = "plain";')
    ]),

  down: (queryInterface, Sequelize) => {
  }
};
