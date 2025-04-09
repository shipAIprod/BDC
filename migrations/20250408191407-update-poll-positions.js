'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.changeColumn('polls', 'position', {
      type: Sequelize.INTEGER,
      allowNull: true,
    });
    await queryInterface.sequelize.query(`
      UPDATE polls AS P
      JOIN poll_settings AS PS ON P.id = PS.pollId
      SET P.position = NULL
      WHERE PS.product = 'pollGroup';
    `);

    await queryInterface.sequelize.query(`
      UPDATE polls AS main
      JOIN (
        SELECT
          id,
          userId,
          @row_number := CASE
            WHEN @current_user = userId THEN @row_number + 1
            ELSE 1
          END AS position,
          @current_user := userId
        FROM polls
        JOIN (SELECT @row_number := 0, @current_user := null) AS vars
        WHERE position IS NOT NULL
        ORDER BY userId, updatedAt DESC, id DESC
      ) AS ordered ON main.id = ordered.id AND main.userId = ordered.userId
      SET main.position = ordered.position
      WHERE main.position IS NOT NULL;
    `);
  },

  async down (queryInterface, Sequelize) {}
};
