'use strict';

module.exports = {
  up: function (queryInterface, Sequelize) {

    return queryInterface.bulkInsert('templates', [
      {
        templateId: 6,
        title: 'correctAnswerOA',
        name: 'Correct Answer',
        assetId: 11,
        type: 'results',
        hidden: true,
        class: 'list'
      },
      {
        templateId: 7,
        title: 'instructionsListOA',
        name: 'Poll with CTA',
        assetId: 11,
        type: 'instructions',
        hidden: true,
        class: 'list'
      },
      {
        templateId: 8,
        title: 'pollOA',
        name: 'Play Poll',
        assetId: 11,
        type: 'results',
        hidden: true,
        class: 'list'
      },
      {
        templateId: 9,
        title: 'leaderboardOA',
        name: 'Leaderboard',
        assetId: 11,
        type: 'leaderboard',
        hidden: true,
        class: 'list'
      },
      {
        templateId: 10,
        title: 'thinList',
        name: 'Short Options',
        assetId: 11,
        type: 'play',
        hidden: true,
        class: 'list'
      },
      {
        templateId: 11,
        title: 'thinListWithImages',
        name: 'Short Options With Images',
        assetId: 11,
        type: 'play',
        hidden: true,
        class: 'list'
      },
      {
        templateId: 12,
        title: 'twoOption',
        name: 'Two Options Circular',
        assetId: 11,
        type: 'play',
        hidden: true,
        class: 'twoOptions'
      },
      {
        templateId: 13,
        title: 'YesNo',
        name: 'Yes / No',
        assetId: 11,
        type: 'play',
        hidden: true,
        class: 'twoOptions'
      }
    ]).then(data => {
      console.log('pass', data);
    }).catch(err => {
      console.log('fail', err);
    });
  },

  down: function (queryInterface, Sequelize) {}
};
