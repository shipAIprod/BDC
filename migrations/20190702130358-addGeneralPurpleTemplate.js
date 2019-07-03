'use strict';

module.exports = {
  up: function (queryInterface, Sequelize) {
    return Promise.all([
      queryInterface.bulkInsert('templates', [
        {
          templateId: 60,
          title: 'generalPurple',
          name: 'General (Purple Options)',
          assetId: 104,
          hidden: true,
          type: 'play',
        },
      ]),
      queryInterface.bulkInsert('assets',[
        {
          uri: '/static/img/generalPurple.png',
          type: 'template',
          label: 'General (Purple Options)'
        },
      ])
    ]).then(() => Promise.all([
      queryInterface.sequelize.query(`
        UPDATE templates AS A JOIN assets as B ON A.name = B.label SET assetId = B.id WHERE A.templateId > 58
      `),
      queryInterface.sequelize.query(`
        INSERT INTO user_templates (userId, templateId) Select 1, templateId from templates where templateId > 58
      `)
    ]));
  },
  down: function (queryInterface, Sequelize) {}
};
