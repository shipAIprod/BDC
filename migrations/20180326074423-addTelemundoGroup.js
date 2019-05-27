'use strict';

module.exports = {
  up: function (queryInterface, Sequelize) {

    return queryInterface.bulkInsert('groups', [
        {
          name: 'Telemundo'
        }
    ]);
  },

  down: function (queryInterface, Sequelize) {}
};
