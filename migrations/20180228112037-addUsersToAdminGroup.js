'use strict';

module.exports = {
  up: function (queryInterface, Sequelize) {
    return queryInterface.sequelize.query(`
      INSERT INTO user_groups (userId, groupId) select 1, groupId from groups where name = 'Admin';
    `);
  },

  down: function (queryInterface, Sequelize) {}
};
