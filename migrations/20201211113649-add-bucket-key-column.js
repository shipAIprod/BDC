'use strict';

module.exports = {
  up: (queryInterface, Sequelize) =>
    queryInterface.addColumn(
      'assets',
      'bucketKey',
      {
        type: Sequelize.STRING,
        allowNull: true
      }
    )
};
