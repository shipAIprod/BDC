'use strict';

module.exports = {
  up: function (queryInterface, Sequelize) {
    return queryInterface.sequelize.query(`
      UPDATE templates SET type = 'on-air',
      class =
        CASE
          WHEN title LIKE 'leaderboard%' THEN 'leaderboard'
          WHEN title LIKE 'instructions%' THEN 'instructions'
          ELSE 'results'
        END
      WHERE title LIKE '%OA'
    `);
  },

  down: function (queryInterface, Sequelize) {}
};
