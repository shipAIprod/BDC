'use strict';

module.exports = {
  up: function (queryInterface, Sequelize) {
    return Promise.all([
      queryInterface.bulkInsert('templates', [
        {
          templateId: 68,
          title: 'rave',
          name: 'Rave',
          assetId: 104,
          hidden: true,
          type: 'play',
        },
      ]),
      queryInterface.bulkInsert('assets',[
        {
          uri: '/static/img/rave.png',
          type: 'template',
          label: 'Rave'
        },
      ]),
      queryInterface.sequelize.query(`
        UPDATE templates AS A JOIN assets as B ON A.name = B.label SET assetId = B.id WHERE A.templateId > 67
      `),
      queryInterface.sequelize.query(`
        INSERT INTO user_templates (userId, templateId) Select 1, templateId from templates where templateId > 67
      `)
    ]);
  },
  down: function (queryInterface, Sequelize) {}
};
