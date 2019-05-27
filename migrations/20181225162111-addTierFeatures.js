'use strict';

const now = new Date().toISOString().slice(0, 19).replace('T', ' ');

module.exports = {
  up: function(queryInterface, Sequelize) {
    return queryInterface.bulkInsert('plan_features', [
      {
        featureId: 1,
        tierId: 1,
        isEnabled: true,
        createdAt: now,
        updatedAt: now
      },
      {
        featureId: 2,
        tierId: 1,
        isEnabled: true,
        createdAt: now,
        updatedAt: now
      },
      {
        featureId: 3,
        tierId: 1,
        isEnabled: true,
        createdAt: now,
        updatedAt: now
      },
      {
        featureId: 4,
        tierId: 1,
        isEnabled: true,
        createdAt: now,
        updatedAt: now
      },
      {
        featureId: 5,
        tierId: 1,
        isEnabled: true,
        createdAt: now,
        updatedAt: now
      },
      {
        featureId: 6,
        tierId: 1,
        isEnabled: true,
        createdAt: now,
        updatedAt: now
      },
      {
        featureId: 7,
        tierId: 1,
        isEnabled: true,
        createdAt: now,
        updatedAt: now
      },
      {
        featureId: 8,
        tierId: 1,
        isEnabled: true,
        createdAt: now,
        updatedAt: now
      },
      {
        featureId: 9,
        tierId: 1,
        isEnabled: false,
        createdAt: now,
        updatedAt: now
      },
      {
        featureId: 10,
        tierId: 1,
        isEnabled: false,
        createdAt: now,
        updatedAt: now
      },
      {
        featureId: 11,
        tierId: 1,
        isEnabled: false,
        createdAt: now,
        updatedAt: now
      },
      {
        featureId: 12,
        tierId: 1,
        isEnabled: false,
        createdAt: now,
        updatedAt: now
      },
      {
        featureId: 13,
        tierId: 1,
        isEnabled: true,
        createdAt: now,
        updatedAt: now
      },
      {
        featureId: 14,
        tierId: 1,
        isEnabled: false,
        createdAt: now,
        updatedAt: now
      },
      {
        featureId: 15,
        tierId: 1,
        isEnabled: false,
        createdAt: now,
        updatedAt: now
      },
      {
        featureId: 1,
        tierId: 2,
        isEnabled: true,
        createdAt: now,
        updatedAt: now
      },
      {
        featureId: 2,
        tierId: 2,
        isEnabled: true,
        createdAt: now,
        updatedAt: now
      },
      {
        featureId: 3,
        tierId: 2,
        isEnabled: true,
        createdAt: now,
        updatedAt: now
      },
      {
        featureId: 4,
        tierId: 2,
        isEnabled: true,
        createdAt: now,
        updatedAt: now
      },
      {
        featureId: 5,
        tierId: 2,
        isEnabled: true,
        createdAt: now,
        updatedAt: now
      },
      {
        featureId: 6,
        tierId: 2,
        isEnabled: true,
        createdAt: now,
        updatedAt: now
      },
      {
        featureId: 7,
        tierId: 2,
        isEnabled: true,
        createdAt: now,
        updatedAt: now
      },
      {
        featureId: 8,
        tierId: 2,
        isEnabled: true,
        createdAt: now,
        updatedAt: now
      },
      {
        featureId: 9,
        tierId: 2,
        isEnabled: true,
        createdAt: now,
        updatedAt: now
      },
      {
        featureId: 10,
        tierId: 2,
        isEnabled: false,
        createdAt: now,
        updatedAt: now
      },
      {
        featureId: 11,
        tierId: 2,
        isEnabled: false,
        createdAt: now,
        updatedAt: now
      },
      {
        featureId: 12,
        tierId: 2,
        isEnabled: false,
        createdAt: now,
        updatedAt: now
      },
      {
        featureId: 13,
        tierId: 2,
        isEnabled: true,
        createdAt: now,
        updatedAt: now
      },
      {
        featureId: 14,
        tierId: 2,
        isEnabled: false,
        createdAt: now,
        updatedAt: now
      },
      {
        featureId: 15,
        tierId: 2,
        isEnabled: false,
        createdAt: now,
        updatedAt: now
      },
      {
        featureId: 1,
        tierId: 4,
        isEnabled: true,
        createdAt: now,
        updatedAt: now
      },
      {
        featureId: 2,
        tierId: 4,
        isEnabled: true,
        createdAt: now,
        updatedAt: now
      },
      {
        featureId: 3,
        tierId: 4,
        isEnabled: true,
        createdAt: now,
        updatedAt: now
      },
      {
        featureId: 4,
        tierId: 4,
        isEnabled: true,
        createdAt: now,
        updatedAt: now
      },
      {
        featureId: 5,
        tierId: 4,
        isEnabled: true,
        createdAt: now,
        updatedAt: now
      },
      {
        featureId: 6,
        tierId: 4,
        isEnabled: true,
        createdAt: now,
        updatedAt: now
      },
      {
        featureId: 7,
        tierId: 4,
        isEnabled: true,
        createdAt: now,
        updatedAt: now
      },
      {
        featureId: 8,
        tierId: 4,
        isEnabled: true,
        createdAt: now,
        updatedAt: now
      },
      {
        featureId: 9,
        tierId: 4,
        isEnabled: true,
        createdAt: now,
        updatedAt: now
      },
      {
        featureId: 10,
        tierId: 4,
        isEnabled: true,
        createdAt: now,
        updatedAt: now
      },
      {
        featureId: 11,
        tierId: 4,
        isEnabled: true,
        createdAt: now,
        updatedAt: now
      },
      {
        featureId: 12,
        tierId: 4,
        isEnabled: false,
        createdAt: now,
        updatedAt: now
      },
      {
        featureId: 13,
        tierId: 4,
        isEnabled: false,
        createdAt: now,
        updatedAt: now
      },
      {
        featureId: 14,
        tierId: 4,
        isEnabled: true,
        createdAt: now,
        updatedAt: now
      },
      {
        featureId: 15,
        tierId: 4,
        isEnabled: false,
        createdAt: now,
        updatedAt: now
      },
      {
        featureId: 1,
        tierId: 5,
        isEnabled: true,
        createdAt: now,
        updatedAt: now
      },
      {
        featureId: 2,
        tierId: 5,
        isEnabled: true,
        createdAt: now,
        updatedAt: now
      },
      {
        featureId: 3,
        tierId: 5,
        isEnabled: true,
        createdAt: now,
        updatedAt: now
      },
      {
        featureId: 4,
        tierId: 5,
        isEnabled: true,
        createdAt: now,
        updatedAt: now
      },
      {
        featureId: 5,
        tierId: 5,
        isEnabled: true,
        createdAt: now,
        updatedAt: now
      },
      {
        featureId: 6,
        tierId: 5,
        isEnabled: true,
        createdAt: now,
        updatedAt: now
      },
      {
        featureId: 7,
        tierId: 5,
        isEnabled: true,
        createdAt: now,
        updatedAt: now
      },
      {
        featureId: 8,
        tierId: 5,
        isEnabled: true,
        createdAt: now,
        updatedAt: now
      },
      {
        featureId: 9,
        tierId: 5,
        isEnabled: true,
        createdAt: now,
        updatedAt: now
      },
      {
        featureId: 10,
        tierId: 5,
        isEnabled: true,
        createdAt: now,
        updatedAt: now
      },
      {
        featureId: 11,
        tierId: 5,
        isEnabled: true,
        createdAt: now,
        updatedAt: now
      },
      {
        featureId: 12,
        tierId: 5,
        isEnabled: true,
        createdAt: now,
        updatedAt: now
      },
      {
        featureId: 13,
        tierId: 5,
        isEnabled: false,
        createdAt: now,
        updatedAt: now
      },
      {
        featureId: 14,
        tierId: 5,
        isEnabled: false,
        createdAt: now,
        updatedAt: now
      },
      {
        featureId: 15,
        tierId: 5,
        isEnabled: true,
        createdAt: now,
        updatedAt: now
      }
    ]);
  },
  down: function(queryInterface, Sequelize) {}
};
