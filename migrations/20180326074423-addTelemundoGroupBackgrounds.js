'use strict';

module.exports = {
  up: function(queryInterface, Sequelize) {
    return queryInterface.sequelize.query(`
      INSERT INTO group_assets (groupId, assetId) SELECT 4, id FROM assets WHERE label like 'WNJU%'
    `);
  },
  down: function (queryInterface, Sequelize) {}
};
