'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    const chatLitePlanTier = await queryInterface.select('', 'plan_tiers', {
      where: {
        name: 'ChatLite'
      }
    });

    const chatLitePlanFeatures = await queryInterface.select('', 'plan_features', {
      where: {
        tierId: chatLitePlanTier[0].id
      }
    });

    const chatPlusTier = await queryInterface.select('', 'plan_tiers', {
      where: {
        name: 'ChatPlus'
      }
    });

    for (const planFeature of chatLitePlanFeatures) {
      await queryInterface.bulkInsert('plan_features', [{
        tierId: chatPlusTier[0].id,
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
