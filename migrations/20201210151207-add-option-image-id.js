'use strict';

module.exports = {
  up: (queryInterface, Sequelize) =>
    queryInterface.addColumn(
      'poll_options',
      'optionImageId',
      {
        type: Sequelize.INTEGER,
        allowNull: true,
      }
    ),
  down: (queryInterface, Sequelize) => {}
};
