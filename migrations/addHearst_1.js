'use strict';

module.exports = {
  up: function (queryInterface, Sequelize) {
    queryInterface.sequelize.query(`
INSERT INTO assets (uri, type, label) VALUES('/static/img/hearst_1.png', 'template', 'Hearst_1');
    `);
    queryInterface.sequelize.query(`
INSERT INTO templates (templateId, title, name, assetId) select 4, 'Hearst_1', 'Hearst #1', id from assets where label = 'Hearst_1';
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
