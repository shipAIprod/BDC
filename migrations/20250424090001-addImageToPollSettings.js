'use strict';

module.exports = {
  up: (queryInterface, Sequelize) =>
    queryInterface.addColumn(
      'poll_settings',
      'badgeImage',
      {
        type: Sequelize.STRING,
        allowNull: true
      }
    ),
    async down(queryInterface, Sequelize) {
      await queryInterface.removeColumn('poll_settings', 'badgeImage');
    }
};