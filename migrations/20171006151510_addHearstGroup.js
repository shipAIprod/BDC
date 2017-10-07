'use strict';

module.exports = {
  up: function (queryInterface, Sequelize) {

  queryInterface.bulkInsert('groups',
    [
      {
        name: 'Hearst'
      }
    ]);
  },

  down: function (queryInterface, Sequelize) {}
};
