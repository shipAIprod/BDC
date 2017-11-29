'use strict';

module.exports = {
  up: function (queryInterface, Sequelize) {
    let databaseName = queryInterface.sequelize.config.database;

    return [
      queryInterface.sequelize.query(`ALTER DATABASE ${databaseName} CHARACTER SET utf8 COLLATE utf8_general_ci`),
      queryInterface.sequelize.query(`ALTER TABLE polls CHARACTER SET utf8 COLLATE utf8_general_ci`),
      queryInterface.sequelize.query(`ALTER TABLE poll_settings CHARACTER SET utf8 COLLATE utf8_general_ci`),
      queryInterface.sequelize.query(`ALTER TABLE poll_questions CHARACTER SET utf8 COLLATE utf8_general_ci`),
      queryInterface.sequelize.query(`ALTER TABLE poll_options CHARACTER SET utf8 COLLATE utf8_general_ci`),
      queryInterface.sequelize.query(`ALTER TABLE poll_presentation_links CHARACTER SET utf8 COLLATE utf8_general_ci`)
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
