'use strict';

module.exports = {
  up: function (queryInterface, Sequelize) {

  queryInterface.bulkInsert('groups',
    [
      {
        name: 'ExciteM'
      }
    ]);
  },

  down: function (queryInterface, Sequelize) {}
};
