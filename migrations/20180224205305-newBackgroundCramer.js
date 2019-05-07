'use strict';

module.exports = {
  up: function(queryInterface, Sequelize) {
    return Promise.all([
      queryInterface.bulkInsert('assets', [
      {
        uri : '/dpz4yao1qvx5h24w9xahk3u0ey71hp.png',
        type: 'background',
        label: 'Color Waves',
      },
    ])
    ]);
  },
  down: function (queryInterface, Sequelize) {}
};
