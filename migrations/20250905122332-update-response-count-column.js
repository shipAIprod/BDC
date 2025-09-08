'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    // First, update all NULL values to 0
    await queryInterface.sequelize.query(
      `UPDATE auth_user SET responseCount = 0 WHERE responseCount IS NULL;`
    );

    // Then modify the column to be NOT NULL with default value 0
    await queryInterface.changeColumn('auth_user', 'responseCount', {
      type: Sequelize.INTEGER,
      allowNull: false,
      defaultValue: 0,
    });
  },

  async down (queryInterface, Sequelize) {
    // Revert the column to allow NULL values and remove default
    await queryInterface.changeColumn('auth_user', 'responseCount', {
      type: Sequelize.INTEGER,
      allowNull: true,
      defaultValue: null,
    });
  }
};
