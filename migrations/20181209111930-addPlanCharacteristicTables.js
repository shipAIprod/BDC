'use strict';
module.exports = {
  up: function(queryInterface, Sequelize) {
    return Promise.all([
      queryInterface.createTable('plan_tiers', {
        id: {
          type: Sequelize.INTEGER,
          autoIncrement: true,
          primaryKey: true,
          allowNull: false,
        },
        name: {
          type: Sequelize.STRING,
          allowNull: false,
        }
      }, {
        timestamps: false,
      }),
      queryInterface.createTable('plan_locations', {
        id: {
          type: Sequelize.INTEGER,
          autoIncrement: true,
          primaryKey: true,
          allowNull: false,
        },
        name: {
          type: Sequelize.STRING,
          allowNull: false,
        }
      }, {
        timestamps: false,
      }),
      queryInterface.createTable('plan_user_statuses', {
        id: {
          type: Sequelize.INTEGER,
          autoIncrement: true,
          primaryKey: true,
          allowNull: false,
        },
        name: {
          type: Sequelize.STRING,
          allowNull: false,
        }
      }, {
        timestamps: false,
      }),
      queryInterface.createTable('plan_lengths', {
        id: {
          type: Sequelize.INTEGER,
          autoIncrement: true,
          primaryKey: true,
          allowNull: false,
        },
        name: {
          type: Sequelize.STRING,
          allowNull: false,
        }
      }, {
        timestamps: false,
      })
    ]);
  },
  down: function(queryInterface, Sequelize) {
    return [
      queryInterface.dropTable('plan_tiers'),
      queryInterface.dropTable('plan_locations'),
      queryInterface.dropTable('plan_user_statuses'),
      queryInterface.dropTable('plan_lengths')
    ];
  }
};
