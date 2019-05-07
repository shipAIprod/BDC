'use strict';

module.exports = {
  up: function (queryInterface, Sequelize) {
    return Promise.all([
      queryInterface.addColumn(
        'user_settings',
        'customPresentationTemplate',
        {
          type: Sequelize.STRING,
          allowNull: true,
        }
      )
    ]);
  },
  down: function (queryInterface, Sequelize) {}
};
