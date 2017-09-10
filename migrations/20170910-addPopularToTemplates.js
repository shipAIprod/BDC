'use strict';

module.exports = {
  up: function (queryInterface, Sequelize) {

    queryInterface.bulkInsert('templates',
        [{title : 'generalActionnews', name: 'Popular', assetId: 31}
        ]);
  },

  down: function (queryInterface, Sequelize) {}
};
