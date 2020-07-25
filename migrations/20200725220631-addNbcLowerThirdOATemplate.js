'use strict';

module.exports = {
  up: (queryInterface, Sequelize) => {
    return Promise.all([
      queryInterface.bulkInsert('templates', [
        {
          templateId: 80,
          title: 'lightNBCLowerThirdOA',
          name: 'Light NBC Lower Third',
          assetId: 104,
          hidden: true,
          type: 'on-air',
          class: 'results',
        }
      ]),
      queryInterface.bulkInsert('assets',[
        {
          uri: '/static/img/lightNBCLowerThirdOA.png',
          type: 'template',
          label: 'Light NBC Lower Third',
          hidden: 1,
        }
      ]),
      queryInterface.sequelize.query(`
        UPDATE templates AS A JOIN assets as B ON A.name = B.label SET assetId = B.id WHERE A.templateId > 79
      `),
      queryInterface.sequelize.query(`
        INSERT INTO user_templates (userId, templateId) Select 1, templateId from templates where templateId > 79
      `)
    ]);
  },
  down: (queryInterface, Sequelize) => {}
};
