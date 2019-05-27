'use strict';

module.exports = {
  up: function (queryInterface, Sequelize) {
    return Promise.all([
      queryInterface.bulkInsert('templates', [
        {
          templateId: 48,
          title: 'decision2018',
          name: 'Decision 2018',
          assetId: 104,
          hidden: true,
          type: 'play',
        },
      ]),
      queryInterface.bulkInsert('assets',[
        {
          uri: '/static/img/decision2018.png',
          type: 'template',
          label: 'Decision 2018'
        },
      ]),
      queryInterface.sequelize.query(`
        UPDATE templates AS A JOIN assets as B ON A.name = B.label SET assetId = B.id WHERE A.templateId > 47
      `),
      queryInterface.sequelize.query(`
        INSERT INTO user_templates (userId, templateId) Select 1, templateId from templates where templateId > 47
      `)
    ]);
  },
  down: function (queryInterface, Sequelize) {}
};
