'use strict';
module.exports = {
  up: (queryInterface, Sequelize) => {
    return [
      queryInterface.addColumn(
        'poll_settings',
        'isOptInEnabled',
        {
          type: Sequelize.BOOLEAN,
          defaultValue: false,
        }
      ),
      queryInterface.addColumn(
        'poll_settings',
        'optInText',
        {
          type: Sequelize.STRING,
          defaultValue: '',
        }
      )
    ]
  },
  down: (queryInterface, Sequelize) => {}
};