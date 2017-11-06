'use strict';

module.exports = {
  up: function (queryInterface, Sequelize) {
    queryInterface.sequelize.query(`
      INSERT INTO group_assets (groupId, assetId)
      SELECT 3, id FROM assets WHERE label like 'Fuse'
    `);
  },

  down: function (queryInterface, Sequelize) {
  }
};
