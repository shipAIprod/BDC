'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    const table = await queryInterface.describeTable('poll_settings');

    if (table.restrictedValidation) {
      await queryInterface.removeColumn('poll_settings', 'restrictedValidation');
    }

    if (!table.restrictedValidationEnabled) {
      await queryInterface.addColumn(
        'poll_settings',
        'restrictedValidationEnabled',
        {
          type: Sequelize.BOOLEAN,
          allowNull: true,
          defaultValue: false
        }
      );
    }

    if (!table.restrictedValidationCount) {
      await queryInterface.addColumn(
        'poll_settings',
        'restrictedValidationCount',
        {
          type: Sequelize.INTEGER,
          allowNull: true,
          defaultValue: null
        }
      );
    }
  },
  async down(queryInterface) {
    const table = await queryInterface.describeTable('poll_settings');

    if (table.restrictedValidationCount) {
      await queryInterface.removeColumn('poll_settings', 'restrictedValidationCount');
    }

    if (table.restrictedValidationEnabled) {
      await queryInterface.removeColumn('poll_settings', 'restrictedValidationEnabled');
    }
  }
};
