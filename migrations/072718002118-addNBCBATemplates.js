'use strict';

module.exports = {
  up: function (queryInterface, Sequelize) {
    return Promise.all([
      queryInterface.bulkInsert('templates', [
        {
          templateId: 41,
          title: 'NBCBA1',
          name: 'NBC Bay Area 1',
          assetId: 104,
          hidden: true,
          type: 'play',
          class: 'list'
        },
        {
          templateId: 42,
          title: 'NBCBALT1',
          name: 'NBC Bay Area LT 1',
          assetId: 104,
          hidden: true,
          type: 'on-air',
          class: 'instructions'
        },
      ]),
      queryInterface.bulkInsert('assets',[
        {
          uri: '/static/img/NBCBA1.png',
          type: 'template',
          label: 'NBC Bay Area 1'
        },
        {
          uri: '/static/img/NBCBALT1.png',
          type: 'template',
          label: 'NBC Bay Area LT 1'
        },
      ]),
      queryInterface.sequelize.query(`
        UPDATE templates AS A JOIN assets as B ON A.name = B.label SET assetId = B.id WHERE A.templateId > 40
      `),
      queryInterface.sequelize.query(`
        INSERT INTO user_templates (userId, templateId) Select 1, templateId from templates where templateId > 40
      `)
    ]);
  },
  down: function (queryInterface, Sequelize) {}
};
