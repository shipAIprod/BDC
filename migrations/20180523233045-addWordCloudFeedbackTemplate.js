'use strict';

module.exports = {
  up: function (queryInterface, Sequelize) {
    return queryInterface.bulkInsert('templates', [
      {
        templateId: 33,
        title: 'feedback/generalShortResponse',
        name: 'Word Cloud Feedback',
        type: 'feedback',
        class: 'wordCloud',
        assetId: 33,
        hidden: false
      },
      {
        templateId: 34,
        title: 'feedback/general',
        name: 'Open Ended Feedback',
        type: 'feedback',
        class: 'qa',
        assetId: 33,
        hidden: false
      }
    ])
    .then(() => {
      return queryInterface.sequelize.query(`
        INSERT INTO assets (uri, type, label) VALUES
        ('/static/img/imvbkd8psl38k50d24jng5smdes15s.png', 'template', 'Word Cloud Feedback'),
        ('/static/img/ohyb0oavils857jc93z13cgz4gbl2k.png', 'template', 'Open Ended Feedback');
      `)
      .then(() => {
        return [
          queryInterface.sequelize.query(`
            UPDATE templates AS A
            JOIN assets as B ON
            A.name = B.label
            SET assetId = B.id
            WHERE templateId > 32`, {
            type: Sequelize.QueryTypes.UPDATE
          }),
          queryInterface.sequelize.query(`
            INSERT INTO user_templates
            (userId, templateId)
            VALUES (1, 33), (1, 34)
          `)
        ];
      });
    });
  },

  down: function (queryInterface, Sequelize) {}
};
