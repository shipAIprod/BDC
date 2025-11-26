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

      // Create temporary table for duplicates
      await queryInterface.sequelize.query(`
        CREATE TEMPORARY TABLE temp_duplicates AS
        SELECT 
          voteId, 
          optionId, 
          pollId, 
          isAnonymous, 
          source,
          MIN(createdAt) as min_created
        FROM poll_voters
        GROUP BY 
          voteId, 
          optionId, 
          pollId, 
          isAnonymous, 
          source
        HAVING COUNT(*) > 1
      `);

      // Delete duplicates keeping the oldest record
      const [deleteResult] = await queryInterface.sequelize.query(`
        DELETE FROM poll_voters 
        WHERE EXISTS (
          SELECT 1 FROM temp_duplicates td
          WHERE poll_voters.voteId = td.voteId
          AND poll_voters.optionId = td.optionId
          AND poll_voters.pollId = td.pollId
          AND poll_voters.isAnonymous = td.isAnonymous
          AND poll_voters.source = td.source
          AND poll_voters.createdAt > td.min_created
        )
      `);

      // Drop temporary table
      await queryInterface.sequelize.query('DROP TEMPORARY TABLE IF EXISTS temp_duplicates');

      // Add primary key constraint
      await queryInterface.addConstraint('poll_voters', {
        fields: ['voteId'],
        type: 'primary key',
        name: 'poll_voters_pkey',
      });
    } catch (error) {
      console.error('Migration failed with error:', error);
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
