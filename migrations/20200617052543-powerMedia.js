'use strict';

module.exports = {
  up: function (queryInterface, Sequelize) {
    return Promise.all([
      queryInterface.bulkInsert('templates', [
        {
          templateId: 74,
          title: 'powerMediaLT1',
          name: 'Power Media LT 1',
          assetId: 104,
          hidden: true,
          type: 'on-air',
          class: 'results',
        },
        {
          templateId: 75,
          title: 'powerMedia1',
          name: 'power Media 1',
          assetId: 104,
          hidden: true,
          type: 'play',
        }
      ]),
      queryInterface.bulkInsert('assets',[
        {
          uri: '/static/img/powerMediaLT1.png',
          type: 'template',
          label: 'Power Media LT 1',
          hidden: 1,
        },
        {
          uri: '/static/img/powerMedia1.png',
          type: 'template',
          label: 'power Media 1',
          hidden: 1,
        }
      ]),
      queryInterface.sequelize.query(`
        UPDATE templates AS A JOIN assets as B ON A.name = B.label SET assetId = B.id WHERE A.templateId > 73
      `),
      queryInterface.sequelize.query(`
        INSERT INTO user_templates (userId, templateId) Select 1, templateId from templates where templateId > 73
      `)
    ]);
  },
  down: function (queryInterface, Sequelize) {}
};
