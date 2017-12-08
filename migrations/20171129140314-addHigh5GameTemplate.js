'use strict';

module.exports = {
  up: function (queryInterface, Sequelize) {
    return [
      queryInterface.bulkInsert('templates', [
          {
            templateId: 21,
            title: 'high5Game',
            name: 'High 5 Game',
            assetId: 31,
            hidden: true
          }
      ]),
      queryInterface.bulkInsert('assets',[
          {
            uri: '/static/img/high5Game.png',
            type: 'template',
            label: 'High 5 Game'
          },
      ]),
      queryInterface.sequelize.query(`
          UPDATE templates AS A JOIN assets as B ON A.name = B.label SET assetId = B.id WHERE A.name = 'High 5 Game'
          `),
      queryInterface.sequelize.query(`
          INSERT INTO user_templates (userId, templateId) VALUES (1, 21)
          `)
        ];
  },

  down: function (queryInterface, Sequelize) {
  }
};
