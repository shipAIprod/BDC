'use strict';

module.exports = {
  up: function(queryInterface, Sequelize) {
    return queryInterface.sequelize.query(`
      INSERT INTO endpoint_settings
      (userId)
      SELECT userId FROM auth_user WHERE userId NOT IN (SELECT userId FROM endpoint_settings)
    `);
  },
  down: function (queryInterface, Sequelize) {}
};