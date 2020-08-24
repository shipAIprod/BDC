'use strict';

module.exports = {
  up: function (queryInterface, Sequelize) {
    return Promise.all([
      queryInterface.bulkInsert('templates', [
        {
          templateId: 31,
          title: 'nextgen_1',
          name: 'Next Gen',
          assetId: 104,
          hidden: true,
          type: 'play',
        }
      ])
    ]);
  },
  down: function (queryInterface, Sequelize) {}
};
