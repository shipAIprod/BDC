'use strict';

module.exports = {
  up: function (queryInterface, Sequelize) {

    queryInterface.bulkInsert('user_groups', [
      {groupId: 4, userId: 33},
      {groupId: 4, userId: 34},
    ]);
  },

  down: function (queryInterface, Sequelize) {}
};
