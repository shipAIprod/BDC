'use strict';

const assets = [
  { label: "Correct Answer", uri: '/static/img/poll-thumb-correct-answer.png'},
  { label: "Question with CTA", uri: '/static/img/poll-thumb-instructions.png'},
  { label: "Play Poll", uri: '/static/img/poll-thumb-actual-poll.png'},
  { label: "Leaderboard On-Air", uri: '/static/img/poll-thumb-leaderboard.png'},
  { label: "Poll with CTA", uri: '/static/img/poll-thumb-instructions.png'}
];

module.exports = {
  up: function (queryInterface, Sequelize) {
    const promises = assets.map((r) => queryInterface.sequelize.query(`
      INSERT INTO assets
      (label, uri, type)
      VALUES
      (:label, :uri, 'template')
    `, {
      replacements: r
    }));
    return Promise.all(promises);
  },

  down: function (queryInterface, Sequelize) {}
};
