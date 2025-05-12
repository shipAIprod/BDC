'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.sequelize.query(`
      UPDATE polls AS P
      JOIN poll_settings AS PS ON P.id = PS.pollId
      SET P.position = NULL
      WHERE PS.product = 'pollGroup';
    `);
    await queryInterface.sequelize.query(`
      UPDATE polls AS P
      SET P.position = NULL
      WHERE P.isDeleted = 1;
    `);
    await queryInterface.sequelize.query(`
      UPDATE polls AS P
      JOIN (
        SELECT id, 
	      ROW_NUMBER() OVER (PARTITION BY userId ORDER BY updatedAt DESC) AS new_position
        FROM polls
        WHERE position IS NOT NULL AND isDeleted = 0
      ) AS ranked_polls ON P.id = ranked_polls.id
      SET P.position = ranked_polls.new_position;
    `);
  },

  async down (queryInterface, Sequelize) {
    /**
     * Add reverting commands here.
     *
     * Example:
     * await queryInterface.dropTable('users');
     */
  }
};
