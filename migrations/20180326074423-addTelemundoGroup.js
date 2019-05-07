'use strict';

module.exports = {
  up: function (queryInterface, Sequelize) {

    return Promise.all([
      queryInterface.bulkInsert('groups', [
        {
          name: 'Telemundo'
        }
      ])
    ]);
  },

  down: function (queryInterface, Sequelize) {}
};
