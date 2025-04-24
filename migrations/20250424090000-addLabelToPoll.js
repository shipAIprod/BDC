'use strict';

module.exports = {
  up: (queryInterface, Sequelize) =>
    queryInterface.addColumn(
      'polls',
      'label',
      {
        type: Sequelize.STRING,
        allowNull: true
      }
    ),
    async down(queryInterface, Sequelize) {
      await queryInterface.removeColumn('polls', 'label');
    }
};