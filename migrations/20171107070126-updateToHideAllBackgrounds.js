'use strict';

module.exports = {
  up: function (queryInterface, Sequelize) {
    queryInterface.sequelize.query(`
      UPDATE assets
      SET hidden = 1
      WHERE type='background' AND hidden = 0
    `);
  },

  down: function (queryInterface, Sequelize) {
  }
};
