'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  up: async (queryInterface, Sequelize) => {
    // Change column type from BOOLEAN/TINYINT to STRING to support textual labels like "Channels"
    await queryInterface.changeColumn('chat_settings', 'groupChannelLabel', {
      type: Sequelize.STRING,
      allowNull: true,
    });
  },

  down: async (queryInterface, Sequelize) => {
    // Revert the column back to BOOLEAN in case of rollback
    await queryInterface.changeColumn('chat_settings', 'groupChannelLabel', {
      type: Sequelize.BOOLEAN,
      allowNull: true,
    });
  },
};
