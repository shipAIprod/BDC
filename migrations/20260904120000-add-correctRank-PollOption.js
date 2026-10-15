'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    const table = await queryInterface.describeTable('poll_options');

    if (!table.correctRank) {
      await queryInterface.addColumn(
        'poll_options',
        'correctRank',
        {
          type: Sequelize.INTEGER,
          allowNull: true,
          defaultValue: null
        }
      );
    }
  },
  down: async (queryInterface) => {
    const table = await queryInterface.describeTable('poll_options');

    if (table.correctRank) {
      await queryInterface.removeColumn('poll_options', 'correctRank');
    }
  }
};
