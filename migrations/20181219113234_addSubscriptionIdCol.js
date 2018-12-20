'use strict';

module.exports = {
  up: function (queryInterface, Sequelize) {
    return queryInterface.addColumn(
      'user_settings',
      'stripeSubscriptionId',
      {
        type: Sequelize.STRING,
        allowNull: true,
      }
    );
  },
  down: function (queryInterface, Sequelize) {}
};