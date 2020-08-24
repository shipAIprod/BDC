'use strict';

module.exports = {
  up: (queryInterface, Sequelize) => {
    return Promise.all([
      queryInterface.bulkInsert('templates', [
        {
          templateId: 81,
          title: 'covenantHouse1',
          name: 'Covenant House 1',
          assetId: 104,
          hidden: true,
          type: 'play'
        }
      ]),
      queryInterface.bulkInsert('assets',[
        {
          uri: '/static/img/covenantHouse1.png',
          type: 'template',
          label: 'Covenant House 1',
          hidden: 1,
        }
      ]),
      queryInterface.sequelize.query(`
        UPDATE templates AS A JOIN assets as B ON A.name = B.label SET assetId = B.id WHERE A.templateId > 80
      `),
      queryInterface.sequelize.query(`
        INSERT INTO user_templates (userId, templateId) Select 1, templateId from templates where templateId > 80
      `)
    ]);
  },
  down: (queryInterface, Sequelize) => {}
};
