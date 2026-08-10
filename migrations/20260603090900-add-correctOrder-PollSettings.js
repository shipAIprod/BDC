'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    const table = await queryInterface.describeTable('poll_settings');

    if (!table.correctOrder) {
      await queryInterface.addColumn(
        'poll_settings',
        'correctOrder',
        {
          type: Sequelize.BOOLEAN,
          allowNull: true,
          defaultValue: false
        }
      );
    }
  },
  down: async (queryInterface) => {
    const table = await queryInterface.describeTable('poll_settings');

    if (table.correctOrder) {
      await queryInterface.removeColumn('poll_settings', 'correctOrder');
    }
  }
};
