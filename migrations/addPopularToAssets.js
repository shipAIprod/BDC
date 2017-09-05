'use strict';

module.exports = {
  up: function (queryInterface, Sequelize) {

	queryInterface.bulkInsert('assets',
        [{uri: '/static/img/popular.png', type: 'template', label: 'Popular'}
        ]);
    /*
      Add altering commands here.
      Return a promise to correctly handle asynchronicity.

      Example:
      return queryInterface.createTable('users', { id: Sequelize.INTEGER });
    */
  },

  down: function (queryInterface, Sequelize) {
    /*
      Add reverting commands here.
      Return a promise to correctly handle asynchronicity.

      Example:
      return queryInterface.dropTable('users');
    */
  }
};
