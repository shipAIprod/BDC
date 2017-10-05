'use strict';

module.exports = {
  up: function(queryInterface, Sequelize) {
    return queryInterface.sequelize.query(`
      INSERT INTO views (userId, name) SELECT userId, 'poll' from auth_user
    `);
  },
  down: function (queryInterface, Sequelize) {
  }
};
