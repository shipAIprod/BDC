'use strict';

module.exports = {
  up: function (queryInterface, Sequelize) {
    return [
      queryInterface.addColumn(
        'poll_options',
        'nextLink',
        {
          type: Sequelize.STRING,
          allowNull: true
        }
      ),
      queryInterface.addColumn(
        'poll_options',
        'nextLinkType',
        {
          type: Sequelize.STRING,
          allowNull: true
        }
      ),
    ];
  },
  down: function (queryInterface, Sequelize) {}
};
