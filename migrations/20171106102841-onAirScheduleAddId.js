'use strict';

module.exports = {
  up: function (queryInterface, Sequelize) {
    return [
      queryInterface.sequelize.query('ALTER TABLE on_air_schedules DROP PRIMARY KEY'),

      queryInterface.addColumn(
        'on_air_schedules',
        'id',
        {
          type: Sequelize.INTEGER,
          autoIncrement: true,
          primaryKey: true,
        }
      ),

    ]
  },

  down: function (queryInterface, Sequelize) {
    /*
      Add reverting commands here.
      Return a promise to correctly handle asynchronicity.

      Example:
      return queryInterface.dropTable('users');
    */
  }
};
