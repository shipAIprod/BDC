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

    const engagePlanTierId = await queryInterface.bulkInsert('plan_tiers', [{
      name: 'Engage'
    }], {});

    return Promise.all(
      planFeatures.map((planFeature) =>
        queryInterface.bulkInsert('plan_features', [{
          tierId: engagePlanTierId,
          featureId: planFeature.featureId,
          isEnabled: planFeature.isEnabled,
          createdAt: new Date(),
          updatedAt: new Date()
        }])
      )
    );
  },

  down: (queryInterface, Sequelize) => {
  }
};
