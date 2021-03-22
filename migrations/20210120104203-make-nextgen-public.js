'use strict';

module.exports = {
  up: (queryInterface, Sequelize) =>
      queryInterface.sequelize.query(`
      UPDATE templates SET hidden = 0 WHERE title = 'nextGen';
    `),

  down: (queryInterface, Sequelize) => {
  }
};
