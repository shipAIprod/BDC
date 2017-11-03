'use strict';

module.exports = {
  up: function (queryInterface, Sequelize) {
    return queryInterface.bulkInsert('media', [
      {
        name: 'Twitter'
      }
    ]);
  },

  down: function (queryInterface, Sequelize) {}
};
