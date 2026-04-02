'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.addColumn('polls', 'logo', {
      type: Sequelize.STRING,
      allowNull: true,
    });

    await queryInterface.addColumn('poll_groups', 'logo', {
      type: Sequelize.STRING,
      allowNull: true,
    });
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.removeColumn('polls', 'logo');
    await queryInterface.removeColumn('poll_groups', 'logo');
  },
};
