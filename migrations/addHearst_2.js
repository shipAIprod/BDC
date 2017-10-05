'use strict';

module.exports = {
  up: function (queryInterface, Sequelize) {
    queryInterface.sequelize.query(`
INSERT INTO assets (uri, type, label) VALUES('/static/img/hearst_2.png', 'template', 'hearst_2');
    `);
    queryInterface.sequelize.query(`
INSERT INTO templates (templateId, title, name, assetId) select 5, 'hearst_2', 'Hearst #2', id from assets where label = 'hearst_2';
    `);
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
