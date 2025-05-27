'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.addColumn('polls', 'phoneNumber', {
      type: Sequelize.STRING,
    });
  }
};
