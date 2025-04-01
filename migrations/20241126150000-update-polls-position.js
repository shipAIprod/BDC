'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.sequelize.query(`
      UPDATE polls AS P
      JOIN poll_settings AS PS ON P.id = PS.pollId
      SET P.position = 0
      WHERE PS.product = 'pollGroup';
    `);
  },

  down: async (queryInterface, Sequelize) => {
    // Add reverting commands here if necessary
  }
};