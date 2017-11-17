'use strict';

const templates = [
  { title: 'instructionsListOA', name: '1. Instructions'},
  { title: 'pollOA', name: '2. Actual Poll'},
  { title: 'correctAnswerOA', name: '3. Poll With Correct Answer'},
  { title: 'leaderboardOA', name: '4. Leaderboard'}
];

module.exports = {
  up: function (queryInterface, Sequelize) {
    const promises = templates.map((r) => queryInterface.sequelize.query(`
      UPDATE templates
      SET name = :name
      WHERE title = :title
    `, {
      replacements: r
    }));
    return Promise.all(promises);
  },

  down: function (queryInterface, Sequelize) {}
};
