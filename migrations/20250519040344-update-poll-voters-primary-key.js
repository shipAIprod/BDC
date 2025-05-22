'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  up: async (queryInterface, Sequelize) => {
    try {
      // Check if table exists
      const tables = await queryInterface.showAllTables();
      if (!tables.includes('poll_voters')) {
        return;
      }

      // Get table info
      const tableInfo = await queryInterface.describeTable('poll_voters');

      // Check if voteId column exists
      if (!tableInfo.voteId) {
        await queryInterface.addColumn('poll_voters', 'voteId', {
          type: Sequelize.STRING,
          allowNull: false,
          defaultValue: Sequelize.UUIDV4,
        });
      } else {
        // Modify column type if needed
        if (tableInfo.voteId.type !== 'VARCHAR(255)') {
          await queryInterface.changeColumn('poll_voters', 'voteId', {
            type: Sequelize.STRING,
            allowNull: false,
          });
        }
      }

      // Add primary key constraint
      await queryInterface.addConstraint('poll_voters', {
        fields: ['voteId'],
        type: 'primary key',
        name: 'poll_voters_pkey',
      });
    } catch (error) {
      throw error;
    }
  },

  down: async (queryInterface, Sequelize) => {
    try {
      await queryInterface.removeConstraint('poll_voters', 'poll_voters_pkey');
    } catch (error) {
      throw error;
    }
  },
};
