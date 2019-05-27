'use strict';

module.exports = {
  up: function (queryInterface, Sequelize) {
    return Promise.all([
      queryInterface.sequelize.query(`
        UPDATE templates set title = 'NBCBALT1Instructions', name = 'NBC Bay Area LT 1 Instructions' WHERE templateId = 42
      `),
      queryInterface.sequelize.query(`
        UPDATE assets set uri = '/static/img/NBCBALT1Instructions.png', label = 'NBC Bay Area LT 1 Instructions' WHERE id = 244
      `),
      queryInterface.bulkInsert('templates', [
        {
          templateId: 43,
          title: 'NBCBALT1Results',
          name: 'NBC Bay Area LT 1 Results',
          assetId: 104,
          hidden: true,
          type: 'on-air',
          class: 'results'
        },
      ]),
      queryInterface.bulkInsert('assets',[
        {
          uri: '/static/img/NBCBALT1Results.png',
          type: 'template',
          label: 'NBC Bay Area LT 1 Results'
        },
      ]),
      queryInterface.sequelize.query(`
        UPDATE templates AS A JOIN assets as B ON A.name = B.label SET assetId = B.id WHERE A.templateId > 42
      `),
      queryInterface.sequelize.query(`
        INSERT INTO user_templates (userId, templateId) Select 1, templateId from templates where templateId > 42
      `)
    ]);
  },
  down: function (queryInterface, Sequelize) {}
};
