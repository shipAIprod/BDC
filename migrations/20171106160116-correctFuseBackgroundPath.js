'use strict';

module.exports = {
  up: function (queryInterface, Sequelize) {
    return queryInterface.sequelize.query(`
      update assets
      set uri = '/C91oZnBy2od4jvWPgUiBj9kZgcpEch.jpg'
      WHERE label = 'Fuse'
    `);
  },

  down: function (queryInterface, Sequelize) {}
};
