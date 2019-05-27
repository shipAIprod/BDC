'use strict';

module.exports = {
  up: function(queryInterface, Sequelize) {
    return Promise.all([
    queryInterface.sequelize.query(`
      DELETE FROM user_templates
      WHERE templateId = 21
    `),
    queryInterface.sequelize.query(`
      DELETE FROM assets
      WHERE label = 'High 5 Game'
    `),
    queryInterface.sequelize.query(`
      DELETE FROM templates
      WHERE name = 'High 5 Game'
    `),
    ]);
  },
  down: function (queryInterface, Sequelize) {}
};
