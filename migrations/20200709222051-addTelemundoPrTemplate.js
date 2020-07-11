'use strict';

module.exports = {
  up: function (queryInterface, Sequelize) {
    return Promise.all([
      queryInterface.bulkInsert('templates', [
        {
          templateId: 77,
          title: 'telemundoPR',
          name: 'Telemundo PR',
          assetId: 104,
          hidden: true,
          type: 'play',
        },
      ]),
      queryInterface.bulkInsert('assets', [
        {
          uri: '/static/img/telemundoPR.png',
          type: 'template',
          label: 'Telemundo PR'
        },
      ]),
      queryInterface.sequelize.query(`
        UPDATE templates AS A JOIN assets as B ON A.name = B.label SET assetId = B.id WHERE A.templateId > 76
      `),
      queryInterface.sequelize.query(`
        INSERT INTO user_templates (userId, templateId) Select 1, templateId from templates where templateId > 76
      `)
    ]);
  },
  down: function (queryInterface, Sequelize) {}
};
