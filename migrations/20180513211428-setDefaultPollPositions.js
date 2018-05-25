'use strict';

module.exports = {
  up: function (queryInterface, Sequelize) {
    return queryInterface.sequelize.query(`
      SELECT userId FROM auth_user
    `, {
      type: Sequelize.QueryTypes.SELECT
    })
    .then((ids) => {
      const userPromises = ids.map((data) => {
        return queryInterface.sequelize.query(`SELECT @s := @s + 1 AS pos, id FROM polls,
          (SELECT @s := 0) counter WHERE userId = ${data.userId} AND isDeleted = 0
          ORDER BY id desc`, {
          type: Sequelize.QueryTypes.SELECT
        })
        .then((pollPositions) => {
          const pollPromises = pollPositions.map((r) => queryInterface.sequelize.query(`
            UPDATE polls
            SET position = :pos
            WHERE polls.id = :id
          `, {
            replacements: r
          }));
          return Promise.all(pollPromises);
        });
      });
      return Promise.all(userPromises);
    });
  },
  down: function (queryInterface, Sequelize) {}
};
