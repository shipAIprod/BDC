'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    // Add id column
    await queryInterface.addColumn('chat_guests', 'id', {
      type: Sequelize.INTEGER,
      autoIncrement: true,
      primaryKey: true,
      first: true,
    });
  },

  down: async (queryInterface, Sequelize) => {
    // Remove id column
    await queryInterface.removeColumn('chat_guests', 'id');
  },
};
