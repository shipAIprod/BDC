'use strict';

module.exports = {
  up: function (queryInterface, Sequelize) {
    queryInterface.sequelize.query(`
      INSERT INTO assets (uri, type, label, hidden)
      VALUES('/fuse-bg.jpg', 'background', 'Fuse', 1);
    `);
  },

  down: function (queryInterface, Sequelize) {
  }
};
