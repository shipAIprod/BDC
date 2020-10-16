'use strict';

module.exports = {
  up: (queryInterface, Sequelize) => {
    return Promise.all([
      queryInterface.bulkInsert('templates', [
        {
          templateId: 84,
          title: 'detuneMcdLTOA',
          name: 'Detune - Macdonalds LT',
          assetId: 104,
          hidden: true,
          type: 'on-air',
          class: 'results',
        }
      ]),
      queryInterface.bulkInsert('assets', [
        {
          uri: '/static/img/detuneMcdLTOA.png',
          type: 'template',
          label: 'Detune - Macdonalds LT',
          hidden: 1,
        }
      ]),
      queryInterface.sequelize.query(`
        UPDATE templates AS A JOIN assets as B ON A.name = B.label SET assetId = B.id WHERE A.templateId > 83
      `),
      queryInterface.sequelize.query(`
        INSERT INTO user_templates (userId, templateId) Select 1, templateId from templates where templateId > 83
      `)
    ]);
  },
  down: (queryInterface, Sequelize) => {}
};
