'use strict';

module.exports = {
  up: function(queryInterface, Sequelize) {
    return Promise.all([
      queryInterface.sequelize.query(`
        INSERT INTO group_assets (groupId, assetId)
        SELECT 2, id FROM assets WHERE label = 'Color Waves'
      `)
    ]);
  },
  down: function (queryInterface, Sequelize) {}
};
