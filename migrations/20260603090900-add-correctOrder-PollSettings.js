'use strict';

module.exports = {
  up: (queryInterface, Sequelize) =>
    queryInterface.addColumn(
      'poll_settings',
      'correctOrder',
      {
        type: Sequelize.BOOLEAN,
        allowNull: true,
        defaultValue: false
      }
    ),
  async down(queryInterface) {
    await queryInterface.removeColumn('poll_settings', 'correctOrder');
  }
};
