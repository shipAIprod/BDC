'use strict';


module.exports = {
  up: (queryInterface, Sequelize) =>
    queryInterface.addColumn(
      'features',
      'hidden',
      {
        type: Sequelize.BOOLEAN,
        defaultValue: false
      }
    ),
  down: (queryInterface, Sequelize) => {}
};
