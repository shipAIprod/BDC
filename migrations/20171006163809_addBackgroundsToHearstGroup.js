'use strict';

module.exports = {
  up: function(queryInterface, Sequelize) {
    queryInterface.sequelize.query(`
      INSERT INTO group_assets (groupId, assetId) SELECT 1, id FROM ASSETS WHERE label like 'HTV%'
      `);
  },
  down: function (queryInterface, Sequelize) {}
};
