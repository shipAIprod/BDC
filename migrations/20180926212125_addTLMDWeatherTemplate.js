'use strict';

module.exports = {
  up: function (queryInterface, Sequelize) {
    return Promise.all([
      queryInterface.bulkInsert('templates', [
        {
          templateId: 55,
          title: 'tlmdWeather',
          name: 'Telemundo Weather',
          assetId: 104,
          hidden: true,
          type: 'play',
        },
      ]),
      queryInterface.bulkInsert('assets',[
        {
          uri: '/static/img/tlmdWeather.jpg',
          type: 'template',
          label: 'Telemundo Weather'
        },
      ]),
      queryInterface.sequelize.query(`
        UPDATE templates AS A JOIN assets as B ON A.name = B.label SET assetId = B.id WHERE A.templateId > 54
      `),
      queryInterface.sequelize.query(`
        INSERT INTO user_templates (userId, templateId) Select 1, templateId from templates where templateId > 54
      `)
    ]);
  },
  down: function (queryInterface, Sequelize) {}
};
