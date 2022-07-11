'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.sequelize.query(`
      UPDATE plan_tiers SET name = 'Engage Old' WHERE name = 'Engage'
    `);

    const basicPlanTier = await queryInterface.select('', 'plan_tiers', {
      where: {
        name: 'Basic'
      }
    });

    const proPlanTier = await queryInterface.select('', 'plan_tiers', {
      where: {
        name: 'Pro'
      }
    });

    const basicPlanFeatures = await queryInterface.select('', 'plan_features', {
      where: {
        tierId: basicPlanTier[0].id
      }
    });

    const proPlanTierFeatures = await queryInterface.select('', 'plan_features', {
      where: {
        tierId: proPlanTier[0].id
      }
    });

    const engagePlanTierId = await queryInterface.bulkInsert('plan_tiers', [{
      name: 'Engage'
    }], {});

    const engagePlusPlanTierId = await queryInterface.bulkInsert('plan_tiers', [{
      name: 'Engage Plus'
    }], {});

    const engageProPlanTierId = await queryInterface.bulkInsert('plan_tiers', [{
      name: 'Engage Pro'
    }], {});

    const engagePlatinumPlanTierId = await queryInterface.bulkInsert('plan_tiers', [{
      name: 'Engage Platinum'
    }], {});

    for (const planFeature of basicPlanFeatures) {
      await queryInterface.bulkInsert('plan_features', [{
        tierId: engagePlanTierId,
        featureId: planFeature.featureId,
        isEnabled: planFeature.isEnabled,
        createdAt: new Date(),
        updatedAt: new Date()
      }]);
    }
    for (const planFeature of proPlanTierFeatures) {
      await queryInterface.bulkInsert('plan_features', [{
        tierId: engagePlusPlanTierId,
        featureId: planFeature.featureId,
        isEnabled: planFeature.isEnabled,
        createdAt: new Date(),
        updatedAt: new Date()
      }]);

      await queryInterface.bulkInsert('plan_features', [{
        tierId: engageProPlanTierId,
        featureId: planFeature.featureId,
        isEnabled: planFeature.isEnabled,
        createdAt: new Date(),
        updatedAt: new Date()
      }]);

      await queryInterface.bulkInsert('plan_features', [{
        tierId: engagePlatinumPlanTierId,
        featureId: planFeature.featureId,
        isEnabled: planFeature.isEnabled,
        createdAt: new Date(),
        updatedAt: new Date()
      }]);
    }

  },

  down: (queryInterface, Sequelize) => {
    /*
      Add reverting commands here.
      Return a promise to correctly handle asynchronicity.

      Example:
      return queryInterface.dropTable('users');
    */
  }
};
