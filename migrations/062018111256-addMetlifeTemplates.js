'use strict';

module.exports = {
  up: function (queryInterface, Sequelize) {
    return queryInterface.bulkInsert('templates', [
      {
        templateId: 35,
        title: 'custom/metlife/vote',
        name: 'Metlife Vote',
        type: 'play',
        class: 'list',
        assetId: 33,
        hidden: true
      },
      {
        templateId: 36,
        title: 'custom/metlife/vote-es',
        name: 'Metlife Vote (ES)',
        type: 'play',
        class: 'list',
        assetId: 33,
        hidden: true
      },
      {
        templateId: 37,
        title: 'custom/metlife/categories',
        name: 'Metlife Categories',
        type: 'play',
        class: 'list',
        assetId: 33,
        hidden: true
      },
      {
        templateId: 38,
        title: 'custom/metlife/categories-es',
        name: 'Metlife Categories (ES)',
        type: 'play',
        class: 'list',
        assetId: 33,
        hidden: true
      },
      {
        templateId: 39,
        title: 'custom/metlife/feedback',
        name: 'Metlife Feedback',
        type: 'feedback',
        class: 'qa',
        assetId: 33,
        hidden: true
      },
      {
        templateId: 40,
        title: 'custom/metlife/feedback-es',
        name: 'Metlife Feedback (ES)',
        type: 'feedback',
        class: 'qa',
        assetId: 33,
        hidden: true
      }
    ])
    .then(() => {
      return queryInterface.sequelize.query(`
        INSERT INTO assets (uri, type, label) VALUES
        ('/static/img/metlifeVote.jpg', 'template', 'Metlife Vote'),
        ('/static/img/metlifeFeedback.jpg', 'template', 'Metlife Feedback'),
        ('/static/img/metlifeCategories.jpg', 'template', 'Metlife Categories'),
        ('/static/img/metlifeVote.jpg', 'template', 'Metlife Vote (ES)'),
        ('/static/img/metlifeFeedback.jpg', 'template', 'Metlife Feedback (ES)'),
        ('/static/img/metlifeCategories.jpg', 'template', 'Metlife Categories (ES)');
      `)
      .then(() => {
        return [
          queryInterface.sequelize.query(`
            UPDATE templates AS A
            JOIN assets as B ON
            A.name = B.label
            SET assetId = B.id
            WHERE templateId > 34`, {
            type: Sequelize.QueryTypes.UPDATE
          }),
          queryInterface.sequelize.query(`
            INSERT INTO user_templates
            (userId, templateId)
            VALUES (1, 35),(1, 36),(1, 37),(1, 38),(1, 39),(1, 40)
          `)
        ];
      });
    });
  },

  down: function (queryInterface, Sequelize) {}
};
