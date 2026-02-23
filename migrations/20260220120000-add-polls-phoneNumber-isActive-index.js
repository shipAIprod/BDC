'use strict';

/** Add composite index on polls(phoneNumber, isActive) for receiveSMS getByPhoneNumber.
 *  Idempotent: only adds index if missing (safe when index was created manually). */
module.exports = {
  async up(queryInterface) {
    const [[{ count }]] = await queryInterface.sequelize.query(`
      SELECT COUNT(*) AS count FROM information_schema.statistics
      WHERE table_schema = DATABASE() AND table_name = 'polls'
        AND index_name = 'idx_polls_phoneNumber_isActive'
    `);
    if (Number(count) === 0) {
      await queryInterface.addIndex('polls', ['phoneNumber', 'isActive'], {
        name: 'idx_polls_phoneNumber_isActive',
      });
    }
  },

  async down(queryInterface) {
    await queryInterface.removeIndex('polls', 'idx_polls_phoneNumber_isActive');
  },
};
