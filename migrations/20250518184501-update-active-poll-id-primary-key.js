'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  up: async (queryInterface, Sequelize) => {
    const tableInfo = await queryInterface.describeTable('active_poll_ids');
    if (tableInfo.id) {
      await queryInterface.removeColumn('active_poll_ids', 'id');
    }

    await queryInterface.changeColumn('active_poll_ids', 'pollId', {
      type: Sequelize.INTEGER,
      primaryKey: true,
      allowNull: false,
      references: {
        model: 'polls',
        key: 'id',
      },
    });

    await queryInterface.changeColumn('active_poll_ids', 'userId', {
      type: Sequelize.INTEGER,
      primaryKey: true,
      allowNull: false,
      references: {
        model: 'auth_user',
        key: 'userId',
      },
    });
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.changeColumn('active_poll_ids', 'pollId', {
      type: Sequelize.INTEGER,
      primaryKey: false,
      allowNull: false,
      references: {
        model: 'polls',
        key: 'id',
      },
    });

    await queryInterface.changeColumn('active_poll_ids', 'userId', {
      type: Sequelize.INTEGER,
      primaryKey: false,
      allowNull: false,
      references: {
        model: 'auth_user',
        key: 'userId',
      },
    });

    const tableInfo = await queryInterface.describeTable('active_poll_ids');
    if (!tableInfo.id) {
      await queryInterface.addColumn('active_poll_ids', 'id', {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false,
      });
    }
  },
};
