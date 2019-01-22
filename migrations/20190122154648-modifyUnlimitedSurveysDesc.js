'use strict';

module.exports = {
  up: function(queryInterface, Sequelize) {
    return queryInterface.sequelize.query(`
    UPDATE features SET description = 'The ability to link multiple choice polls to each other and form a survey. This is ideal for collecting feedback via an email after the event' WHERE name = 'unlimitedSurveys'
    `);
  },
  down: function (queryInterface, Sequelize) {}
};