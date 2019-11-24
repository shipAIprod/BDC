'use strict';

module.exports = {
  up: function (queryInterface, Sequelize) {
    return Promise.all([
      queryInterface.bulkInsert('templates', [
        {
          templateId: 65,
          title: 'nbc10ClassicLight',
          name: 'Classic Light',
          assetId: 104,
          hidden: true,
          type: 'play'
        },
        {
          templateId: 66,
          title: 'nbc10ClassicDark',
          name: 'Classic Dark',
          assetId: 104,
          hidden: true,
          type: 'play'
        }
      ]),
      queryInterface.bulkInsert('assets',[
        {
          uri: '/static/img/nbc10ClassicLight.png',
          type: 'template',
          label: 'Classic Light',
          hidden: 1
        },
        {
          uri: '/static/img/nbc10ClassicDark.png',
          type: 'template',
          label: 'Classic Dark',
          hidden: 1
        },
      ])
    ])
    .then(() => Promise.all([
      queryInterface.sequelize.query(`
        UPDATE templates AS A JOIN assets as B ON A.name = B.label SET assetId = B.id WHERE A.templateId > 64
      `),
      queryInterface.sequelize.query(`
        INSERT INTO user_templates (userId, templateId) Select 1, templateId from templates where templateId > 64
      `)
    ]));
  },
  down: function (queryInterface, Sequelize) {}
};
