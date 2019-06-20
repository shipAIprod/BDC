'use strict';

module.exports = {
  up: function (queryInterface, Sequelize) {
    return Promise.all([
      queryInterface.bulkInsert('templates', [
        {
          templateId: 31,
          title: 'telemundo_1',
          name: 'Telemundo Basic',
          assetId: 104,
          hidden: true,
          type: 'play',
        },
        {
          templateId: 32,
          title: 'telemundo_2',
          name: 'Telemundo Yes/No',
          assetId: 104,
          hidden: true,
          type: 'play',
        },
      ]),
      queryInterface.bulkInsert('assets',[
        {
          uri: '/static/img/telemundoBasicRed.png',
          type: 'template',
          label: 'Telemundo Basic'
        },
        {
          uri: '/static/img/telemundoYesNoBlue.png',
          type: 'template',
          label: 'Telemundo Yes/No'
        },
      ]),
      queryInterface.sequelize.query(`
        UPDATE templates AS A JOIN assets as B ON A.name = B.label SET assetId = B.id WHERE A.templateId > 30
      `),
      queryInterface.sequelize.query(`
        INSERT INTO user_templates (userId, templateId) Select 1, templateId from templates where templateId > 30
      `)
    ]);
  },
  down: function (queryInterface, Sequelize) {}
};
