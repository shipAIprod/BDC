'use strict';

module.exports = {
  up: function (queryInterface, Sequelize) {

	queryInterface.bulkInsert('assets',
        [{uri: '/static/img/hearst_1.png', type: 'template', label: 'Hearst_1'}
        ]);
  set @assetId = last_insert_id();
  queryInterface.bulkInsert('tables',
        [{templateId: 11, title: 'hearst_1', name: 'Hearst_1', assetId: @assetId}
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
