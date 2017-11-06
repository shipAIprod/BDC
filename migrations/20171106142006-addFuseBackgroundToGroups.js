'use strict';

module.exports = {
  up: function (queryInterface, Sequelize) {
    let queries = [];
    for(let i = 2; i <= 3; ++i) {
      queries.push(queryInterface.sequelize.query(`
        INSERT INTO group_assets (groupId, assetId)
        SELECT ${i}, id FROM assets WHERE label = 'Fuse'
      `));
    }
    return queries;
  },

  down: function (queryInterface, Sequelize) {
  }
};
