'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.addColumn(
      'auth_user',
      'verified',
      {
        type: Sequelize.BOOLEAN,
        defaultValue: true,
      }
    );
  },
  down: async (queryInterface, Sequelize) => {
    await queryInterface.removeColumn('auth_user', 'verified');
  }
};
