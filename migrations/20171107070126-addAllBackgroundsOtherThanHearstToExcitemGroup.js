'use strict';

module.exports = {
  up: function (queryInterface, Sequelize) {
    return queryInterface.sequelize.query(`
      INSERT INTO group_assets (groupId, assetId)
      SELECT 2, id FROM assets WHERE type='background' AND hidden=0
    `);
  },
  down: function (queryInterface, Sequelize) {
  }
};
