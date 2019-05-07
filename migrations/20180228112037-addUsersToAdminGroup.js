'use strict';

module.exports = {
  up: function (queryInterface, Sequelize) {
    return Promise.all([
      queryInterface.sequelize.query(`
        INSERT INTO user_groups (userId, user_groups.groupId) SELECT userId, auth_user.groupId FROM auth_user JOIN groups WHERE groups.name = 'Admin' AND userId IN (1, 9, 192, 803);
      `)
    ]);
  },

  down: function (queryInterface, Sequelize) {}
};
