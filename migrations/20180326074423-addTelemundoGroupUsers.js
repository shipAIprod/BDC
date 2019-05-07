'use strict';

module.exports = {
  up: function (queryInterface, Sequelize) {
    return Promise.all([
      queryInterface.bulkInsert('user_groups', [
        {groupId: 4, userId: 1},
      ])
    ]);
  },

  down: function (queryInterface, Sequelize) {}
};
