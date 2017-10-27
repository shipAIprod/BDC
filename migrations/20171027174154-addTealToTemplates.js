'use strict';

module.exports = {
  up: function (queryInterface, Sequelize) {
    return queryInterface.bulkInsert('templates', [
      {
        templateId: 14,
        title: 'teal',
        name: 'Teal',
        assetId: 31,
        hidden: true
      }
    ]);
  },

  down: function (queryInterface, Sequelize) {}
};
