'use strict';

module.exports = {
  up: function (queryInterface, Sequelize) {
    return Promise.all([
      queryInterface.addColumn(
        'plans',
        'tierId',
        {
          type: Sequelize.INTEGER,
          allowNull: false
        }
      ),
      queryInterface.addColumn(
        'plans',
        'locationId',
        {
          type: Sequelize.INTEGER,
          allowNull: false
        }
      ),
      queryInterface.addColumn(
        'plans',
        'userStatusId',
        {
          type: Sequelize.INTEGER,
          allowNull: false
        }
      ),
      queryInterface.addColumn(
        'plans',
        'lengthId',
        {
          type: Sequelize.INTEGER,
          allowNull: false
        }
      ),
      queryInterface.addColumn(
        'plans',
        'recurringPrice',
        {
          type: Sequelize.INTEGER,
          allowNull: true
        }
      ),
      queryInterface.removeColumn(
        'plans',
        'name'
      ),
      queryInterface.removeColumn(
        'plans',
        'internalId'
      )
    ]);
  },
  down: function (queryInterface, Sequelize) {}
};
