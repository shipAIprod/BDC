'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('user_poll_responses', {
      id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true,
      },
      pollId: {
        type: Sequelize.INTEGER,
        references: {
          model: 'polls',
          key: 'id',
        },
      },
      userId: {
        type: Sequelize.INTEGER,
        references: {
          model: 'auth_user',
          key: 'userId',
        },
      },
      type: {
        type: Sequelize.STRING,
        allowNull: false,
      },
      CMS: Sequelize.JSON,
      FB: Sequelize.JSON,
      Overall: Sequelize.JSON,
      SMS: Sequelize.JSON,
      TW: Sequelize.JSON,
      WEB: Sequelize.JSON,
      totalCount: {
        type: Sequelize.INTEGER,
        allowNull: false,
        defaultValue: 0,
      },
      date: {
        type: Sequelize.DATEONLY,
        allowNull: false,
      },
      createdAt: {
        type: Sequelize.DATE,
        allowNull: false,
      },
      updatedAt: {
        type: Sequelize.DATE,
        allowNull: false,
      },
    });

    // Ensure one row per poll per day and type
    await queryInterface.addIndex('user_poll_responses', ['pollId', 'date', 'type'], {
      unique: true,
      name: 'user_poll_responses_pollId_date_type_unique',
    });

    // Helpful index for user-level queries per day range and type
    await queryInterface.addIndex('user_poll_responses', ['userId', 'date', 'type'], {
      name: 'user_poll_responses_userId_date_type_index',
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.removeIndex(
      'user_poll_responses',
      'user_poll_responses_userId_date_type_index'
    );
    await queryInterface.removeIndex(
      'user_poll_responses',
      'user_poll_responses_pollId_date_type_unique'
    );
    await queryInterface.dropTable('user_poll_responses');
  },
};


