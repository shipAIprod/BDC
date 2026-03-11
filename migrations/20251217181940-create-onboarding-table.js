'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('onboarding', {
      id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true,
      },
      userId: {
        type: Sequelize.INTEGER,
        allowNull: false,
        unique: true,
        references: {
          model: 'auth_user',
          key: 'userId',
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE',
      },
      industry: {
        type: Sequelize.STRING,
        allowNull: false,
      },
      useCases: {
        type: Sequelize.JSON,
        allowNull: true,
        defaultValue: null,
      },
      goals: {
        type: Sequelize.JSON,
        allowNull: true,
        defaultValue: null,
      },
      completedAt: {
        type: Sequelize.DATE,
        allowNull: true,
      },
      date_created: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
      },
      date_updated: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP'),
      },
    });

    // Create index on userId for faster lookups
    await queryInterface.addIndex('onboarding', ['userId'], {
      name: 'idx_onboarding_userId',
      unique: true,
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.removeIndex('onboarding', 'idx_onboarding_userId');
    await queryInterface.dropTable('onboarding');
  }
};

