'use strict';

module.exports = {
  up: function(queryInterface, Sequelize) {
    return queryInterface.sequelize.query(`
    UPDATE features SET description = 'Our support staff will be happy to answer any questions' WHERE name = 'emailSupport'
    `);
  },
  down: function (queryInterface, Sequelize) {}
};