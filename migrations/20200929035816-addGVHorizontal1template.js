'use strict';

module.exports = {
  up: (queryInterface, Sequelize) => {
    return Promise.all([
      queryInterface.bulkInsert('templates', [
        {
          templateId: 83,
          title: 'gvHorizontal1',
          name: 'GV Horizontal 1',
          assetId: 201,
          type: 'play',
          hidden: true
        }
      ]),
      queryInterface.bulkInsert('assets', [
        {
          uri: '/static/img/gvHorizontal1.png',
          type: 'template',
          label: 'GV Horizontal 1'
        }
      ])
    ])
    .then(() => Promise.all([
      queryInterface.sequelize.query(`
        UPDATE templates AS A JOIN assets as B ON A.name = B.label SET assetId = B.id WHERE A.templateId > 82
      `),
      queryInterface.sequelize.query(`
        INSERT INTO user_templates (userId, templateId) Select 1, templateId from templates where templateId > 82
      `)
    ]));
  },

  down: (queryInterface, Sequelize) => {}
};
