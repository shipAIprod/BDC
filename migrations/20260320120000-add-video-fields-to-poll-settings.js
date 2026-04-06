'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.addColumn('poll_settings', 'WEBHeaderVideoURL', {
      type: Sequelize.STRING,
      allowNull: true,
    });

    await queryInterface.addColumn('poll_settings', 'WEBHeaderMediaType', {
      type: Sequelize.STRING,
      allowNull: true,
      defaultValue: 'image',
    });
  },
  down: async (queryInterface) => {
    await queryInterface.removeColumn('poll_settings', 'WEBHeaderVideoURL');
    await queryInterface.removeColumn('poll_settings', 'WEBHeaderMediaType');
  },
};
