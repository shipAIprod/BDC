'use strict';

module.exports = {
  up: (queryInterface, Sequelize) => {
    return Promise.all([
      queryInterface.bulkInsert('templates', [
        {
          templateId: 86,
          title: 'nextGen',
          name: 'Next Gen Open Ended',
          assetId: 108,
          hidden: true,
          type: 'feedback',
          class: 'qa'
        }
      ]),
      queryInterface.bulkInsert('assets',[
        {
          uri: '/static/img/nextGenOEBg.png',
          type: 'template',
          label: 'Next Gen Open Ended',
        }
      ]),
      queryInterface.sequelize.query(`
        UPDATE templates AS A JOIN assets as B ON A.name = B.label SET assetId = B.id WHERE A.templateId > 85
      `),
      queryInterface.sequelize.query(`
        INSERT INTO user_templates (userId, templateId) Select 1, templateId from templates where templateId > 85
      `)
    ]);
  },
  down: (queryInterface, Sequelize) => {}
};
