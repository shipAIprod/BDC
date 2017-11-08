'use strict';

module.exports = {
  up: function (queryInterface, Sequelize) {
    return [
      queryInterface.bulkInsert('templates', [
        {
          templateId: 17,
          title: 'tealWithImages',
          name: 'Teal With Images',
          assetId: 31,
          hidden: true
        }
      ]),
      queryInterface.bulkInsert('assets',[
        {
          uri: '/static/img/tealWithImages.png',
          type: 'template',
          label: 'Teal With Images'
        },
      ]),
      queryInterface.sequelize.query(`
      UPDATE templates AS A JOIN assets as B ON A.name = B.label SET assetId = B.id WHERE A.name = 'Teal With Images'
      `),
      queryInterface.sequelize.query(`
      INSERT INTO user_templates (userId, templateId) VALUES (1, 17)
      `)
    ];
  },

  down: function (queryInterface, Sequelize) {}
};
