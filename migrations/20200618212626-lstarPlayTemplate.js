'use strict';

module.exports = {
  up: function (queryInterface, Sequelize) {
    return Promise.all([
      queryInterface.bulkInsert('templates', [
        {
          templateId: 76,
          title: 'lstar',
          name: 'LStar',
          assetId: 104,
          hidden: true,
          type: 'play',
        },
      ]),
      queryInterface.bulkInsert('assets', [
        {
          uri: '/static/img/lstar.png',
          type: 'template',
          label: 'LStar'
        },
      ]),
      queryInterface.sequelize.query(`
        UPDATE templates AS A JOIN assets as B ON A.name = B.label SET assetId = B.id WHERE A.templateId > 75
      `),
      queryInterface.sequelize.query(`
        INSERT INTO user_templates (userId, templateId) Select 1, templateId from templates where templateId > 75
      `)
    ]);
  },
  down: function (queryInterface, Sequelize) {}
};
