'use strict';

module.exports = {
  up: function (queryInterface, Sequelize) {
    return [
      queryInterface.addColumn(
        'poll_settings',
        'WEBNextType',
        {
          type: Sequelize.STRING,
          default: 'none'
        }
      )
    ];
  },
  down: function (queryInterface, Sequelize) {}
};
