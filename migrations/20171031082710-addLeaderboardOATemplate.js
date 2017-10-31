'use strict';

module.exports = {
  up: function (queryInterface, Sequelize) {
    return queryInterface.bulkInsert('templates', [
      {
        templateId: 15,
        title: 'leaderboardOA',
        name: 'Leaderboard On-Air',
        assetId: 11,
        type: 'leaderboard',
        hidden: true
      }
    ]);
  },

  down: function (queryInterface, Sequelize) {}
};
