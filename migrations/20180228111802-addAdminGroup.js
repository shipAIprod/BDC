'use strict';

module.exports = {
  up: function (queryInterface, Sequelize) {
    return Promise.all([
      queryInterface.sequelize.query(`
        INSERT INTO groups (name) values ('Admin');
      `)
    ]);
  },

  down: function (queryInterface, Sequelize) {}
};
