'use strict';
module.exports = {
  up: function(queryInterface, Sequelize) {
    return queryInterface.createTable('user_tours', {
        userId: {
          type: Sequelize.INTEGER,
          primaryKey: true,
          autoIncrement: false
        },
        tour: {
          type: Sequelize.TEXT,
          allowNull: true
        },
        updatedAt: Sequelize.DATE,
        createdAt: Sequelize.DATE
    });
  },
  down: function(queryInterface, Sequelize) {
    return queryInterface.dropTable('user_tour');
  }
};
