'use strict';

module.exports = {
  up: (queryInterface, Sequelize) => {
    return Promise.all([
      queryInterface.bulkInsert('templates', [
        {
          templateId: 85,
          title: 'nextGen',
          name: 'Next Gen Word Cloud',
          assetId: 107,
          hidden: true,
          type: 'feedback',
          class: 'wordCloud'
        }
      ]),
      queryInterface.bulkInsert('assets',[
        {
          uri: '/static/img/nextGenWCBg.png',
          type: 'template',
          label: 'Next Gen Word Cloud',
        }
      ]),
      queryInterface.sequelize.query(`
        UPDATE templates AS A JOIN assets as B ON A.name = B.label SET assetId = B.id WHERE A.templateId > 84
      `),
      queryInterface.sequelize.query(`
        INSERT INTO user_templates (userId, templateId) Select 1, templateId from templates where templateId > 84
      `)
    ]);
  },
  down: (queryInterface, Sequelize) => {}
};
