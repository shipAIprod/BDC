'use strict';

module.exports = {
  up: function (queryInterface, Sequelize) {
    return queryInterface.sequelize.query(
      'UPDATE auth_user SET eventCode = accountName'
    );
  },
  down: function (queryInterface, Sequelize) {}
};