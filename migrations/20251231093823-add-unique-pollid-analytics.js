'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    // Step 1: Check if UNIQUE constraint already exists
    const [constraints] = await queryInterface.sequelize.query(`
      SELECT COUNT(*) as count
      FROM INFORMATION_SCHEMA.KEY_COLUMN_USAGE
      WHERE
        TABLE_SCHEMA = DATABASE()
        AND TABLE_NAME = 'analytics_option_source'
        AND CONSTRAINT_NAME = 'analytics_option_source_pollId_unique'
    `);

    const constraintExists = constraints[0].count > 0;

    if (!constraintExists) {
      // Step 2: Add UNIQUE constraint on pollId
      // eslint-disable-next-line no-console
      console.log('[Migration] Adding UNIQUE constraint on pollId...');
      await queryInterface.addConstraint('analytics_option_source', {
        fields: ['pollId'],
        type: 'unique',
        name: 'analytics_option_source_pollId_unique',
      });
      // eslint-disable-next-line no-console
      console.log('[Migration] UNIQUE constraint added successfully');
    } else {
      // eslint-disable-next-line no-console
      console.log('[Migration] UNIQUE constraint already exists');
    }

    // Step 3: Add index for performance (if not exists)
    const [indexes] = await queryInterface.sequelize.query(`
      SELECT COUNT(*) as count
      FROM INFORMATION_SCHEMA.STATISTICS
      WHERE
        TABLE_SCHEMA = DATABASE()
        AND TABLE_NAME = 'analytics_option_source'
        AND INDEX_NAME = 'analytics_option_source_pollId_idx'
    `);

    const indexExists = indexes[0].count > 0;

    if (!indexExists) {
      // eslint-disable-next-line no-console
      console.log('[Migration] Adding index on pollId for performance...');
      await queryInterface.addIndex('analytics_option_source', ['pollId'], {
        name: 'analytics_option_source_pollId_idx',
      });
      // eslint-disable-next-line no-console
      console.log('[Migration] Index added successfully');
    } else {
      // eslint-disable-next-line no-console
      console.log('[Migration] Index already exists');
    }
  },

  down: async (queryInterface, Sequelize) => {
    // Remove UNIQUE constraint
    try {
      await queryInterface.removeConstraint(
        'analytics_option_source',
        'analytics_option_source_pollId_unique'
      );
      // eslint-disable-next-line no-console
      console.log('[Migration] UNIQUE constraint removed');
    } catch (error) {
      // eslint-disable-next-line no-console
      console.log('[Migration] Constraint may not exist:', error.message);
    }

    // Remove index
    try {
      await queryInterface.removeIndex(
        'analytics_option_source',
        'analytics_option_source_pollId_idx'
      );
      // eslint-disable-next-line no-console
      console.log('[Migration] Index removed');
    } catch (error) {
      // eslint-disable-next-line no-console
      console.log('[Migration] Index may not exist:', error.message);
    }
  },
};
