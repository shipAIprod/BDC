'use strict';

module.exports = {
  up: function (queryInterface, Sequelize) {

    queryInterface.bulkInsert('user_groups', [
      {groupId: 2, userId: 1},
      {groupId: 2, userId: 9},
      {groupId: 2, userId: 12},
      {groupId: 2, userId: 14},
      {groupId: 2, userId: 170},
      {groupId: 2, userId: 225},
    ]);
  },

  down: function (queryInterface, Sequelize) {}
};
