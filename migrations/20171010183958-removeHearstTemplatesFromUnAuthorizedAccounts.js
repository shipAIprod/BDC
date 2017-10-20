'use strict';

module.exports = {
  up: function(queryInterface, Sequelize) {
    return queryInterface.sequelize.query(`
      DELETE FROM user_templates
      WHERE templateId in (4,5) AND userId NOT IN (1,600,601,602,603,604,605)
    `);
  },
  down: function (queryInterface, Sequelize) {}
};
