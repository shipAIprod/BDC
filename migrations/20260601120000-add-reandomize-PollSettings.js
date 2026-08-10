'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    const table = await queryInterface.describeTable('poll_settings');

    if (!table.randomize) {
      await queryInterface.addColumn(
        'poll_settings',
        'randomize',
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

    if (table.randomize) {
      await queryInterface.removeColumn('poll_settings', 'randomize');
    }
  }
};
