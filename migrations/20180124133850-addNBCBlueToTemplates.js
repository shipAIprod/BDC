'use strict';

module.exports = {
  up: function (queryInterface, Sequelize) {
    return Promise.all([
      queryInterface.bulkInsert('templates', [
        {
          templateId: 28,
          title: 'multipleNBC',
          name: 'Plain Blue',
          assetId: 104,
          hidden: false,
          type: 'play',
          class: 'list'
        },
      ]),
      queryInterface.bulkInsert('assets',[
        {
          uri: '/static/img/blueNBC.png',
          type: 'template',
          label: 'Plain Blue'
        },
      ]),
      queryInterface.sequelize.query(`
        UPDATE templates AS A JOIN assets as B ON A.name = B.label SET assetId = B.id WHERE A.templateId > 27
      `),
      queryInterface.sequelize.query(`
        INSERT INTO user_templates (userId, templateId) Select 1, templateId from templates where templateId > 27
      `)
    ]);
  },

  down: function (queryInterface, Sequelize) {
  }
};
