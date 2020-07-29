'use strict';

module.exports = {
  up: function (queryInterface, Sequelize) {
    return Promise.all([
      queryInterface.bulkInsert('templates', [
        {
          templateId: 78,
          title: 'darkNBCFullScreenOA',
          name: 'Dark NBC FullScreen',
          assetId: 104,
          hidden: true,
          type: 'on-air',
          class: 'results',
        },
        {
          templateId: 79,
          title: 'lightNBCFullScreenOA',
          name: 'Light NBC FullScreen',
          assetId: 104,
          hidden: true,
          type: 'on-air',
          class: 'results',
        }
      ]),
      queryInterface.bulkInsert('assets',[
        {
          uri: '/static/img/darkNBCFullScreenOA.png',
          type: 'template',
          label: 'Dark NBC FullScreen',
          hidden: 1,
        },
        {
          uri: '/static/img/lightNBCFullScreenOA.png',
          type: 'template',
          label: 'Light NBC FullScreen',
          hidden: 1,
        }
      ]),
      queryInterface.sequelize.query(`
        UPDATE templates AS A JOIN assets as B ON A.name = B.label SET assetId = B.id WHERE A.templateId > 77
      `),
      queryInterface.sequelize.query(`
        INSERT INTO user_templates (userId, templateId) Select 1, templateId from templates where templateId > 77
      `)
    ]);
  },
  down: function (queryInterface, Sequelize) {}
};
