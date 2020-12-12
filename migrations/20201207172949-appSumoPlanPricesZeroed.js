'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) =>
    queryInterface.sequelize.query(`
      UPDATE appsumo_plans set price = 0;
    `),

  down: (queryInterface, Sequelize) => {
  }
};
