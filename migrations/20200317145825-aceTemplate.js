'use strict';

module.exports = {
  up: function (queryInterface, Sequelize) {
    return Promise.all([
      queryInterface.bulkInsert('templates', [
        {
          templateId: 67,
          title: 'aceGeneral',
          name: 'Ace General',
          assetId: 104,
          hidden: true,
          type: 'play'
        }
      ]),
      queryInterface.bulkInsert('assets', [
        {
          uri: '/static/img/aceGeneral.png',
          type: 'template',
          label: 'Ace General',
          hidden: 1
        }
      ])
    ])
      .then(() => Promise.all([
        queryInterface.sequelize.query(`
        UPDATE templates AS A JOIN assets as B ON A.name = B.label SET assetId = B.id WHERE A.templateId > 66
      `),
        queryInterface.sequelize.query(`
        INSERT INTO user_templates (userId, templateId) Select 1, templateId from templates where templateId > 66
      `)
      ]));
  },
  down: function (queryInterface, Sequelize) {}
};
