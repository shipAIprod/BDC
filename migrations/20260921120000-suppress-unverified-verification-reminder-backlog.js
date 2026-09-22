'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.sequelize.query(
      `UPDATE auth_user
          SET verification_reminder_sent = true
        WHERE verified = false
          AND verification_reminder_sent = false
          AND date_created <= NOW() - INTERVAL 5 DAY`,
      { type: Sequelize.QueryTypes.UPDATE },
    );
  },
  async down() {},
};
