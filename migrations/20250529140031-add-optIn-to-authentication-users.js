'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    const authUserColumns = await queryInterface.describeTable('authentication_users');
    if (!authUserColumns.optIn) {
      await queryInterface.addColumn('authentication_users', 'optIn', {
        type: Sequelize.BOOLEAN,
        allowNull: true,
      });
    }
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.removeColumn('authentication_users', 'optIn');
  },
};
