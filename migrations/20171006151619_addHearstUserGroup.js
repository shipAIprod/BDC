'use strict';

module.exports = {
  up: function (queryInterface, Sequelize) {

    queryInterface.bulkInsert('user_groups', [
      {groupId: 1, userId: 600},
      {groupId: 1, userId: 601},
      {groupId: 1, userId: 602},
      {groupId: 1, userId: 603},
      {groupId: 1, userId: 604},
      {groupId: 1, userId: 605},
    ]);
  },

  down: function (queryInterface, Sequelize) {}
};
