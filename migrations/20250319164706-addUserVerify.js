'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    return queryInterface.addColumn(
      'auth_user',
      'verified',
      {
        type: Sequelize.BOOLEAN,
        defaultValue: true,
      }
    );
  }
};
