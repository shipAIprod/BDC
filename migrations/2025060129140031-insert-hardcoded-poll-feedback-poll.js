'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    const now = new Date();
    await queryInterface.bulkInsert('polls', [
      {
        id: -1,
        userId: null,
        isActive: true,
        stopDate: '2025-06-06',
        isDeleted: false,
        type: 'poll',
        position: 1,
        revision: 1,
        label: 'Hardcoded poll for feedback',
        pollGroupId: null,
        whitelistId: null,
        phoneNumber: '5551234567',
        createdAt: now,
        updatedAt: now,
      },
    ]);
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.bulkDelete('polls', { id: -1 });
  },
};
