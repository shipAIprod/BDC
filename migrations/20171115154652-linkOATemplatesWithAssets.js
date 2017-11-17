'use strict';

module.exports = {
  up: function (queryInterface, Sequelize) {
    return queryInterface.sequelize.query(`
      UPDATE templates AS A JOIN assets as B
      ON A.name = B.label
      SET assetId = B.id
      WHERE A.type = 'on-air'
    `);
  },

  down: function (queryInterface, Sequelize) {}
};
