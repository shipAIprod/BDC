'use strict';

module.exports = {
  up: function (queryInterface, Sequelize) {
    return [
      queryInterface.bulkInsert('assets', [
        {
          uri: '/static/img/twoOptionsBlueLTOA.jpg',
          type: 'template',
          label: 'Blue Lower Third (2 Options)'
        },
        {
          uri: '/static/img/blueCityOA.jpg',
          type: 'template',
          label: 'Blue City'
        }
      ]),
      queryInterface.sequelize.query(`
        UPDATE templates AS A JOIN
        assets AS B ON A.name = B.label
        SET A.assetId = B.id
        WHERE templateId IN (18, 19)
      `)
    ];
  },

  down: function (queryInterface, Sequelize) {}
};
