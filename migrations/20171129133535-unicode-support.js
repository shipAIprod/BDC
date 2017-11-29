'use strict';

module.exports = {
  up: function (queryInterface, Sequelize) {
    let databaseName = queryInterface.sequelize.config.database;

    return [
      queryInterface.sequelize.query(`ALTER DATABASE ${databaseName} CHARACTER SET utf8 COLLATE utf8_general_ci`),
      queryInterface.sequelize.query(`ALTER TABLE polls CONVERT TO CHARACTER SET utf8 COLLATE utf8_general_ci`),
      queryInterface.sequelize.query(`ALTER TABLE poll_settings CONVERT TO CHARACTER SET utf8 COLLATE utf8_general_ci`),
      queryInterface.sequelize.query(`ALTER TABLE poll_questions CONVERT TO CHARACTER SET utf8 COLLATE utf8_general_ci`),
      queryInterface.sequelize.query(`ALTER TABLE poll_options CONVERT TO CHARACTER SET utf8 COLLATE utf8_general_ci`),
      queryInterface.sequelize.query(`ALTER TABLE poll_presentation_links CONVERT TO CHARACTER SET utf8 COLLATE utf8_general_ci`)
    ];
  },

  down: function (queryInterface, Sequelize) {
    /*
      Add reverting commands here.
      Return a promise to correctly handle asynchronicity.

      Example:
      return queryInterface.dropTable('users');
    */
  }
};
