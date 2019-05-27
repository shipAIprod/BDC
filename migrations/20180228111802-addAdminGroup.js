'use strict';

module.exports = {
  up: function (queryInterface, Sequelize) {
    return queryInterface.sequelize.query(`
        INSERT INTO groups (name) values ('Admin');
    `);
  },

  down: function (queryInterface, Sequelize) {}
};
