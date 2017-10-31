'use strict';

module.exports = {
  up: function (queryInterface, Sequelize) {
    queryInterface.sequelize.query(`
      INSERT INTO endpoint_settings (userId, requireLogin)
      SELECT userId, true FROM auth_user user
      JOIN groups
      ON user.groupId = groups.groupId
      WHERE groups.name = 'Fuse' OR groups.name = 'ExciteM';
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
