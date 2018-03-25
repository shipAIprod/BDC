'use strict';

module.exports = {
  up: function (queryInterface, Sequelize) {
    return [
      queryInterface.sequelize.query(`
        INSERT INTO user_groups (userId, groupId) select 1, groupId from groups where name = 'Admin';
      `),
      //Belal
      queryInterface.sequelize.query(`
        INSERT INTO user_groups (userId, groupId) select ?, groupId from groups where name = 'Admin';
      `),
      //Betty
      queryInterface.sequelize.query(`
        INSERT INTO user_groups (userId, groupId) select 803, groupId from groups where name = 'Admin';
      `),
      //Karen
      queryInterface.sequelize.query(`
        INSERT INTO user_groups (userId, groupId) select 9, groupId from groups where name = 'Admin';
      `)
    ];
  },

  down: function (queryInterface, Sequelize) {}
};
