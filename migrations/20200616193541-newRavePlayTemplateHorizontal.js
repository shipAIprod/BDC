'use strict';

module.exports = {
  up: (queryInterface, Sequelize) => {
    return Promise.all([
      queryInterface.bulkInsert('templates', [
        {
          templateId: 73,
          title: 'raveHorizontal',
          name: 'Rave Horizontal',
          assetId: 201,
          type: 'play',
          class: 'list',
          hidden: true
        }
      ]),
      queryInterface.bulkInsert('assets', [
        {
          uri: '/static/img/raveHorizontal.png',
          type: 'template',
          label: 'Rave Horizontal'
        }
      ])
    ])
    .then(() => Promise.all([
      queryInterface.sequelize.query(`
        UPDATE templates AS A JOIN assets as B ON A.name = B.label SET assetId = B.id WHERE A.templateId > 72
      `),
      queryInterface.sequelize.query(`
        INSERT INTO user_templates (userId, templateId) Select 1, templateId from templates where templateId > 72
      `)
    ]));
  },

  down: (queryInterface, Sequelize) => {}
};
