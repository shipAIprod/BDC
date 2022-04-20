'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    const planTiers = await queryInterface.select('', 'plan_tiers', {
      where: {
        name: 'Basic'
      }
    });

    const planFeatures = await queryInterface.select('', 'plan_features', {
      where: {
        tierId: planTiers[0].id
      }
    });

    const chatFreePlanTierId = await queryInterface.bulkInsert('plan_tiers', [{
      name: 'ChatFree'
    }], {});

    const chatLitePlanTierId = await queryInterface.bulkInsert('plan_tiers', [{
      name: 'ChatLite'
    }], {});

    for (const planFeature of planFeatures) {
      await queryInterface.bulkInsert('plan_features', [{
        tierId: chatFreePlanTierId,
        featureId: planFeature.featureId,
        isEnabled: planFeature.isEnabled,
        createdAt: new Date(),
        updatedAt: new Date()
      }]);

      await queryInterface.bulkInsert('plan_features', [{
        tierId: chatLitePlanTierId,
        featureId: planFeature.featureId,
        isEnabled: planFeature.isEnabled,
        createdAt: new Date(),
        updatedAt: new Date()
      }]);
    }
  },
  down: (queryInterface, Sequelize) => {
  }
};
