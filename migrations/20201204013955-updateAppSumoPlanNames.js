'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.sequelize.query(`
      ALTER TABLE appsumo_plans DROP INDEX name;
    `);
    await queryInterface.sequelize.query(`
      UPDATE appsumo_plans set name = 'Pro';
    `);
  },
  down: (queryInterface, Sequelize) => {
  }
};
