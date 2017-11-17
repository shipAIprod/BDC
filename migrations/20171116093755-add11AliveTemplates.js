'use strict';

module.exports = {
  up: function (queryInterface, Sequelize) {
    return [
      queryInterface.bulkInsert('templates', [
        {
          templateId: 18,
          title: 'twoOptionsBlueLTOA',
          name: 'Blue Lower Third (2 Options)',
          assetId: 11,
          type: 'on-air',
          class: 'results',
          hidden: true
        },
        {
          templateId: 19,
          title: 'blueCityOA',
          name: 'Blue City',
          assetId: 11,
          type: 'on-air',
          class: 'results',
          hidden: true
        }
      ]),
      queryInterface.sequelize.query(`
        INSERT INTO user_templates
        (userId, templateId)
        VALUES
        (1, 18), (1, 19)
      `),
      queryInterface.sequelize.query(`
        DELETE FROM user_templates WHERE templateId = 7
      `)
    ];
  },

  down: function (queryInterface, Sequelize) {
  }
};
