'use strict';

module.exports = {
  up: function (queryInterface, Sequelize) {
    queryInterface.sequelize.query(`
    INSERT INTO assets (uri, type, label) VALUES('/static/img/hearst_1.png', 'template', 'Hearst_1');
    set @assetId = last_insert_id();
    INSERT INTO templates (templateId, title, name, assetId) VALUES(4, 'Hearst_1', 'Hearst #1', @assetId);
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
