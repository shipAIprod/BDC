'use strict';

module.exports = {
  up: function (queryInterface, Sequelize) {
    return queryInterface.bulkInsert('templates', [
      {
        templateId: 16,
        title: 'instructionsListOA',
        name: 'Poll with CTA',
        assetId: 11,
        type: 'instructions',
        hidden: true
      }
    ]);
  },

  down: function (queryInterface, Sequelize) {}
};
