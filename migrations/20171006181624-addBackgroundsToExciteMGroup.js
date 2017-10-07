'use strict';

module.exports = {
  up: function(queryInterface, Sequelize) {
    queryInterface.sequelize.query(`
      INSERT INTO group_assets (groupId, assetId) SELECT 2, id FROM ASSETS WHERE label like 'ExM%'
      `);
  },
  down: function (queryInterface, Sequelize) {}
};
