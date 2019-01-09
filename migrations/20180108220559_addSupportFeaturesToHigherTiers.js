'use strict';

const now = new Date().toISOString().slice(0, 19).replace('T', ' ');

module.exports = {
  up: function(queryInterface, Sequelize) {
    return queryInterface.bulkInsert('plan_features', [
      {
        featureId: 13,
        tierId: 4,
        isEnabled: true,
        createdAt: now,
        updatedAt: now
      },
      {
        featureId: 13,
        tierId: 5,
        isEnabled: true,
        createdAt: now,
        updatedAt: now
      },
      {
        featureId: 14,
        tierId: 5,
        isEnabled: true,
        createdAt: now,
        updatedAt: now
      },
      {
        featureId: 13,
        tierId: 6,
        isEnabled: true,
        createdAt: now,
        updatedAt: now
      },
      {
        featureId: 14,
        tierId: 6,
        isEnabled: true,
        createdAt: now,
        updatedAt: now
      },
      {
        featureId: 13,
        tierId: 7,
        isEnabled: true,
        createdAt: now,
        updatedAt: now
      },
      {
        featureId: 14,
        tierId: 7,
        isEnabled: true,
        createdAt: now,
        updatedAt: now
      },
    ]);
  },
  down: function(queryInterface, Sequelize) {}
};
