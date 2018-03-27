'use strict';

module.exports = {
  up: function (queryInterface, Sequelize) {
    return queryInterface.sequelize.query(`
        INSERT INTO user_groups (userId, groupId) SELECT userId, groupId FROM auth_user JOIN groups WHERE groups.name = 'Admin' AND userId IN (1, 9, 192, 803);
    `);
  },

  down: function (queryInterface, Sequelize) {}
};
