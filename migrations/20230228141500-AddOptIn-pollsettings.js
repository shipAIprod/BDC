'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    try {
      await queryInterface.addColumn(
        'poll_settings',
        'isOptInEnabled',
        {
          type: Sequelize.BOOLEAN,
          defaultValue: false,
        }
      );
      queryInterface.addColumn(
        'poll_settings',
        'optInText',
        {
          type: Sequelize.STRING,
          defaultValue: '',
        }
      )
      return Promise.resolve();
    } catch (e) {
      return Promise.reject(e);
    }
  }
};