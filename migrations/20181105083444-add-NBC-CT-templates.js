'use strict';

module.exports = {
  up: function (queryInterface, Sequelize) {
    return Promise.all([
      queryInterface.bulkInsert('templates', [
        {
          templateId: 57,
          title: 'NBCCTLT2Images',
          name: 'NBC CT LT 2 (images)',
          assetId: 104,
          hidden: true,
          type: 'on-air',
          class: 'results',
        },
      ]),
      queryInterface.bulkInsert('assets',[
        {
          uri: '/static/img/NBCCTLT2Images.png',
          type: 'template',
          label: 'NBC CT LT 2 (images)',
          hidden: 1,
        },
      ]),
      queryInterface.sequelize.query(`
        UPDATE templates AS A JOIN assets as B ON A.name = B.label SET assetId = B.id WHERE A.templateId > 56
      `),
      queryInterface.sequelize.query(`
        INSERT INTO user_templates (userId, templateId) Select 1, templateId from templates where templateId > 56
      `)
    ]);
  },
  down: function (queryInterface, Sequelize) {}
};
