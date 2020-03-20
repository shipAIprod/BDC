'use strict';

module.exports = {
  up: (queryInterface, Sequelize) =>
    queryInterface.sequelize.query(`
      INSERT INTO groups (name) values ('Ace');
    `),
  down: (queryInterface, Sequelize) => {}
};
