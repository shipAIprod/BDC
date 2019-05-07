'use strict';

module.exports = {
  up: function (queryInterface, Sequelize) {
    return Promise.all([
      queryInterface.bulkInsert('templates', [
        {
          templateId: 29,
          title: 'telemundo47Instructions',
          name: 'Telemundo 47 Instructions',
          assetId: 104,
          hidden: true,
          type: 'on-air',
          class: 'instructions'
        },
        {
          templateId: 30,
          title: 'telemundo47Results',
          name: 'Telemundo 47 Results',
          assetId: 104,
          hidden: true,
          type: 'on-air',
          class: 'results'
        },
      ]),
      queryInterface.bulkInsert('assets',[
        {
          uri: '/static/img/telemundo47Instructions.png',
          type: 'template',
          label: 'Telemundo 47 Instructions'
        },
        {
          uri: '/static/img/telemundo47Results.png',
          type: 'template',
          label: 'Telemundo 47 Results'
        },
      ]),
      queryInterface.sequelize.query(`
        UPDATE templates AS A JOIN assets as B ON A.name = B.label SET assetId = B.id WHERE A.templateId > 28
      `),
      queryInterface.sequelize.query(`
        INSERT INTO user_templates (userId, templateId) Select 1, templateId from templates where templateId > 28
      `)
    ]);
  },
  down: function (queryInterface, Sequelize) {}
};
