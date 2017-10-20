'use strict';

module.exports = {
  up: function(queryInterface, Sequelize) {
    return queryInterface.sequelize.query(`
      UPDATE templates set type = 'play'
    `);
  },
  down: function (queryInterface, Sequelize) {}
};
