'use strict';

module.exports = {
  up: function (queryInterface, Sequelize) {
    return Promise.all([
      queryInterface.bulkInsert('templates', [
        {
          templateId: 63,
          title: 'uniOfOregon1',
          name: 'U Of Oregon 1',
          assetId: 104,
          hidden: true,
          type: 'play'
        },
        {
          templateId: 64,
          title: 'uniOfOregonOA1',
          name: 'U Of Oregon Results',
          assetId: 104,
          hidden: true,
          type: 'on-air',
          class: 'results'
        }
      ]),
      queryInterface.bulkInsert('assets',[
        {
          uri: '/static/img/uniOfOregon1.png',
          type: 'template',
          label: 'U Of Oregon 1',
          hidden: 1
        },
        {
          uri: '/static/img/uniOfOregonOA1.png',
          type: 'template',
          label: 'U Of Oregon Results',
          hidden: 1
        },
      ])
    ])
    .then(() => Promise.all([
      queryInterface.sequelize.query(`
        UPDATE templates AS A JOIN assets as B ON A.name = B.label SET assetId = B.id WHERE A.templateId > 62
      `),
      queryInterface.sequelize.query(`
        INSERT INTO user_templates (userId, templateId) Select 1, templateId from templates where templateId > 62
      `)
    ]));
  },
  down: function (queryInterface, Sequelize) {}
};
