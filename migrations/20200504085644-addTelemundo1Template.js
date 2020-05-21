'use strict';

module.exports = {
  up: (queryInterface, Sequelize) => {
    return Promise.all([
      queryInterface.bulkInsert('templates', [
        {
          templateId: 69,
          title: 'telemundo1',
          name: 'Telemundo1',
          assetId: 201,
          type: 'on-air',
          class: 'results',
          hidden: false
        }
      ]),
      queryInterface.bulkInsert('assets', [
        {
          uri: '/static/img/telemundo1.jpg',
          type: 'template',
          label: 'Telemundo1'
        }
      ])
    ])
    .then(() => Promise.all([
      queryInterface.sequelize.query(`
        UPDATE templates AS A JOIN assets as B ON A.name = B.label SET assetId = B.id WHERE A.templateId > 68
      `),
      queryInterface.sequelize.query(`
        INSERT INTO user_templates (userId, templateId) Select 1, templateId from templates where templateId > 68
      `)
    ]));
  },

  down: (queryInterface, Sequelize) => {
    /*
      Add reverting commands here.
      Return a promise to correctly handle asynchronicity.

      Example:
      return queryInterface.dropTable('users');
    */
  }
};
