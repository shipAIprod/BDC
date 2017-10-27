'use strict';

module.exports = {
  up: function (queryInterface, Sequelize) {
    return queryInterface.bulkInsert('assets',[
      {
        uri: '/static/img/teal.png',
        type: 'template',
        label: 'Teal'
      },
    ]);
  },

  down: function (queryInterface, Sequelize) {}
};
