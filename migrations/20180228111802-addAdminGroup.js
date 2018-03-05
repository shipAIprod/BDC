'use strict';

module.exports = {
  up: function (queryInterface, Sequelize) {

  queryInterface.bulkInsert('groups',
    [
      {
        name: 'Admin'
      }
    ]);
  },

  down: function (queryInterface, Sequelize) {}
};
