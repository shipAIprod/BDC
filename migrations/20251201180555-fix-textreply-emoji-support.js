'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    // Convert the entire poll_settings table to utf8mb4 to support emojis
    await queryInterface.sequelize.query(
      'ALTER TABLE poll_settings CONVERT TO CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;'
    );
  }
};

