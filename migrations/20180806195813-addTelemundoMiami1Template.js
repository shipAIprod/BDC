'use strict';

module.exports = {
  up: function (queryInterface, Sequelize) {
    return Promise.all([
      queryInterface.bulkInsert('templates', [
        {
          templateId: 44,
          title: 'telemundoMiamiWithFeedback',
          name: 'Telemundo Miami (with feedback)',
          assetId: 104,
          hidden: true,
          type: 'play',
        },
      ]),
      queryInterface.bulkInsert('assets',[
        {
          uri: '/static/img/telemundoMiamiWithFeedback.png',
          type: 'template',
          label: 'Telemundo Miami (with feedback)'
        },
      ]),
      queryInterface.sequelize.query(`
        UPDATE templates AS A JOIN assets as B ON A.name = B.label SET assetId = B.id WHERE A.templateId > 43
      `),
      queryInterface.sequelize.query(`
        INSERT INTO user_templates (userId, templateId) Select 1, templateId from templates where templateId > 43
      `)
    ]);
  },
  down: function (queryInterface, Sequelize) {}
};
