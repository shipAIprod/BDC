'use strict';

const records = [
      {oldTitle: 'instructionsListOA', newTitle: 'instructionsQuestionOnlyOA'},
      {oldTitle: 'leaderboardOA', newTitle: 'leaderboard'},
];

module.exports = {
  up: function (queryInterface, Sequelize) {
    const promises = records.map((r) => queryInterface.sequelize.query(`
      UPDATE templates
      SET title = :newTitle
      WHERE title = :oldTitle
    `, {
      replacements: r
    }));
    return Promise.all(promises);
  },

  down: function (queryInterface, Sequelize) {}
};
