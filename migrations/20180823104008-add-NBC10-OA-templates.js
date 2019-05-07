'use strict';

module.exports = {
  up: function (queryInterface, Sequelize) {
    return Promise.all([
      queryInterface.bulkInsert('templates', [
        {
          templateId: 46,
          title: 'NBC10HSBResultsOA',
          name: 'NBC 10 HSB Results',
          assetId: 104,
          hidden: true,
          type: 'on-air',
          class: 'results',
        },
        {
          templateId: 47,
          title: 'NBC10HSBInstructionsOA',
          name: 'NBC 10 HSB Instructions',
          assetId: 104,
          hidden: true,
          type: 'on-air',
          class: 'instructions',
        },
      ]),
      queryInterface.bulkInsert('assets',[
        {
          uri: '/static/img/NBC10HSBInstructionsOA.png',
          type: 'template',
          label: 'NBC 10 HSB Instructions',
          hidden: 1,
        },
        {
          uri: '/static/img/NBC10HSBResultsOA.png',
          type: 'template',
          label: 'NBC 10 HSB Results',
          hidden: 1,
        },
      ]),
      queryInterface.sequelize.query(`
        UPDATE templates AS A JOIN assets as B ON A.name = B.label SET assetId = B.id WHERE A.templateId > 45
      `),
      queryInterface.sequelize.query(`
        INSERT INTO user_templates (userId, templateId) Select 1, templateId from templates where templateId > 45
      `)
    ]);
  },
  down: function (queryInterface, Sequelize) {}
};
