'use strict';

module.exports = {
  up: function (queryInterface, Sequelize) {
    let databaseName = queryInterface.sequelize.config.database;
    return queryInterface.sequelize.query(`
      ALTER DATABASE ${databaseName} CHARACTER SET utf8 COLLATE utf8_general_ci
    `);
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
