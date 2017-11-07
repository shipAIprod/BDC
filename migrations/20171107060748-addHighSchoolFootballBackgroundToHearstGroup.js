'use strict';

module.exports = {
  up: function (queryInterface, Sequelize) {
    return queryInterface.sequelize.query(`
    INSERT INTO group_assets (groupId, assetId) SELECT 1, id FROM assets WHERE label='High School Football'
    `);
  },

  down: function (queryInterface, Sequelize) {
  }
};
