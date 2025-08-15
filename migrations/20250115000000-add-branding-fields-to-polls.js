'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.addColumn('polls', 'brandingName', {
      type: Sequelize.STRING,
      allowNull: true,
    });

    await queryInterface.addColumn('polls', 'brandingImage', {
      type: Sequelize.STRING,
      allowNull: true,
    });

    await queryInterface.addColumn('polls', 'brandingLink', {
      type: Sequelize.STRING,
      allowNull: true,
    });
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.removeColumn('polls', 'brandingName');
    await queryInterface.removeColumn('polls', 'brandingImage');
    await queryInterface.removeColumn('polls', 'brandingLink');
  },
};
