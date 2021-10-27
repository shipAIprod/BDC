'use strict';

module.exports = {
  up: (queryInterface, Sequelize) => {
    return queryInterface.addColumn(
      'user_settings',
      'captchaEnabled',
      {
        type: Sequelize.BOOLEAN,
        defaultValue: false,
      }
    );
  },

  down: (queryInterface, Sequelize) => {
  }
};
