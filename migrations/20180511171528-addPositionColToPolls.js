'use strict';

module.exports = {
  up: function (queryInterface, Sequelize) {
    return Promise.all([
      queryInterface.addColumn(
        'polls',
        'position',
        {
          type: Sequelize.INTEGER,
          allowNull: false,
          defaultValue: 1
        }
      )
    ]);
  },
  down: function (queryInterface, Sequelize) {}
};
