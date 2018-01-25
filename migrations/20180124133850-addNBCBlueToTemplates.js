'use strict';

module.exports = {
  up: function (queryInterface, Sequelize) {
    return [
      queryInterface.bulkInsert('templates', [
        {
          templateId: 28,
          title: 'multipleNBC',
          name: 'NBC Blue',
          assetId: 104,
          hidden: true,
          type: 'play',
          class: 'list'
        },
      ]),
      queryInterface.bulkInsert('assets',[
        {
          uri: '/static/img/blueNBC.png',
          type: 'template',
          label: 'NBC Blue'
        },
      ]),
      queryInterface.sequelize.query(`
        UPDATE templates AS A JOIN assets as B ON A.name = B.label SET assetId = B.id WHERE A.templateId > 27
      `),
      queryInterface.sequelize.query(`
        INSERT INTO user_templates (userId, templateId) Select 1, templateId from templates where templateId > 27
      `)
    ];
  },

  down: function (queryInterface, Sequelize) {
  }
};
