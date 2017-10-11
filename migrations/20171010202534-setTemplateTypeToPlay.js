'use strict';

module.exports = {
  up: function(queryInterface, Sequelize) {
    queryInterface.sequelize.query(`
      UPDATE templates set type = 'play'
    `);
  },
  down: function (queryInterface, Sequelize) {}
};
