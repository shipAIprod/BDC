'use strict';

module.exports = {
  up: function (queryInterface, Sequelize) {
    return queryInterface.addColumn(
      'auth_user',
      'verified',
      {
        type: Sequelize.BOOLEAN,
        defaultValue: true,
      }
    );
  },
};
