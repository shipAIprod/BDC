'use strict';

module.exports = {
  up: (queryInterface, Sequelize) =>
    queryInterface.addColumn(
      'poll_settings',
      'randomize',
      {
        type: Sequelize.BOOLEAN,
        allowNull: true,
        defaultValue: false
      }
    ),
    async down(queryInterface, Sequelize) {
      await queryInterface.removeColumn('poll_settings', 'randomize');
    }
};