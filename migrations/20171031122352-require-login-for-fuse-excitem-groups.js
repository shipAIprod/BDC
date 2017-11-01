'use strict';

module.exports = {
  up: function (queryInterface, Sequelize) {
    return queryInterface.sequelize.query(`
      INSERT INTO endpoint_settings (userId, requireLogin)
      SELECT A.userId, true FROM auth_user AS A JOIN
      user_groups AS B ON A.userId = B.userId JOIN
      groups AS C ON B.groupId = C.groupId WHERE
      C.name in ('ExciteM', 'Fuse')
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
