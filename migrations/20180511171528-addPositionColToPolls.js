'use strict';

module.exports = {
  up: function (queryInterface, Sequelize) {
    return queryInterface.addColumn(
      'polls',
      'position',
      {
        type: Sequelize.INTEGER,
        allowNull: false,
        defaultValue: 2147483647,
      }
    );
  },
  down: function (queryInterface, Sequelize) {}
};
