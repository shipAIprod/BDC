'use strict';

module.exports = {
  up: function(queryInterface, Sequelize) {
    return queryInterface.sequelize.query(`
    ALTER TABLE plans MODIFY COLUMN price INT(11) NULL
    `);
  },
  down: function (queryInterface, Sequelize) {}
};