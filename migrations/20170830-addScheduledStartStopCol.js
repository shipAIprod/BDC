'use strict';

module.exports = {
  up: function (queryInterface, Sequelize) {
    return [
      queryInterface.addColumn(
        'poll_settings',
        'scheduledStart',
        {
          type: Sequelize.DATE,
          allowNull: true,
        }
      ),
      queryInterface.addColumn(
        'poll_settings',
        'scheduledStop',
        {
          type: Sequelize.DATE,
          allowNull: true,
        }
      ),
    ]
  },
  down: function (queryInterface, Sequelize) {}
};
