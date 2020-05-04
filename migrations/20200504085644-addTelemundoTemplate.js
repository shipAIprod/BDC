'use strict';

module.exports = {
  up: (queryInterface, Sequelize) => {
    return queryInterface.bulkInsert('templates', [
      {
        templateId: 71,
        title: 'telemundo',
        name: 'Telemundo',
        assetId: 201,
        type: 'on-air',
        class: 'results',
        hidden: false
      }
    ]);
  },

  down: (queryInterface, Sequelize) => {
    /*
      Add reverting commands here.
      Return a promise to correctly handle asynchronicity.

      Example:
      return queryInterface.dropTable('users');
    */
  }
};
