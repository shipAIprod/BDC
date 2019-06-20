'use strict';

module.exports = {
  up: function (queryInterface, Sequelize) {
    let databaseName = queryInterface.sequelize.config.database;

    return Promise.all([
      queryInterface.sequelize.query(`ALTER DATABASE ${databaseName} CHARACTER SET utf8 COLLATE utf8_general_ci`),
      queryInterface.sequelize.query(`ALTER TABLE user_settings CONVERT TO CHARACTER SET utf8 COLLATE utf8_general_ci`)
    ]);
  },

  down: function (queryInterface, Sequelize) {
  }
};
