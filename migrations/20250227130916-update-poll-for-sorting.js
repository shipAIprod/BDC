'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.sequelize.query(`
      UPDATE polls AS P
      JOIN poll_settings AS PS ON P.id = PS.pollId
      SET P.position = null
      WHERE PS.product = 'pollGroup';
    `);
    return queryInterface.changeColumn('Polls', 'position', {
      type: Sequelize.INTEGER,
      allowNull: true,
    });
  },

  async down (queryInterface, Sequelize) {
    return queryInterface.changeColumn('Polls', 'position', {
      type: Sequelize.INTEGER,
      allowNull: false,
    });
  }
};
