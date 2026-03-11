'use strict';

/**
 * Backfill display name for email-only users who have name='Anonymous' or null.
 * Sets name to the local part of email (characters before @).
 * Does not affect users who already have a real display name.
 */
module.exports = {
  up: async (queryInterface) => {
    await queryInterface.sequelize.query(`
      UPDATE authentication_users
      SET name = SUBSTRING_INDEX(email, '@', 1)
      WHERE (name IS NULL OR name = 'Anonymous')
        AND email IS NOT NULL
        AND email != ''
        AND email LIKE '%@%'
    `);
  },

  down: async () => {
    // Data migration - no safe reverse. Names would need to be restored from backup if needed.
  },
};
