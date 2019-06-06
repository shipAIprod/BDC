'use strict';

module.exports = {
  up: function (queryInterface, Sequelize) {
    return queryInterface.sequelize.query(
      'UPDATE auth_user SET eventCode = accountName WHERE planId != 8'
    );
  },
  down: function (queryInterface, Sequelize) {}
};