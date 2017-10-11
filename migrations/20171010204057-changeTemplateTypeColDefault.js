'use strict';

module.exports = {
  up: function(queryInterface, Sequelize) {
    queryInterface.sequelize.query(`
    ALTER TABLE templates MODIFY COLUMN type VARCHAR(255) NOT NULL DEFAULT 'play'
    `);
  },
  down: function (queryInterface, Sequelize) {}
};