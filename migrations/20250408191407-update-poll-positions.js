'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.changeColumn('polls', 'position', {
      type: Sequelize.INTEGER,
      allowNull: true,
    });

    await queryInterface.sequelize.query(`
      UPDATE polls SET position = NULL;
    `);

    // Update only engage polls with sequential positions
    await queryInterface.sequelize.query(`
      UPDATE polls AS main
      JOIN (
        SELECT
          t.*,
          @rn := IF(@curr_user = t.userId, @rn + 1, 1) AS new_position,
          @curr_user := t.userId
        FROM (
          SELECT P.id, P.userId
          FROM polls P
          JOIN poll_settings PS ON P.id = PS.pollId
          WHERE PS.product = 'engage'
          ORDER BY P.userId, P.updatedAt DESC, P.id DESC
        ) t
        CROSS JOIN (SELECT @rn := 0, @curr_user := NULL) vars
      ) AS ordered ON main.id = ordered.id
      SET main.position = ordered.new_position;
    `);
  },

  async down (queryInterface, Sequelize) {}
};
