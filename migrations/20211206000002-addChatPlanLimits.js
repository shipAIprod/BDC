'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    //get plan_tiers by name 'ChatFree', 'ChatLite'
    const chatPlanTiers = [
      ...await queryInterface.select('', 'plan_tiers', {
        where: {
          name: 'ChatFree'
        }
      }),
      ...await queryInterface.select('', 'plan_tiers', {
        where: {
          name: 'ChatLite'
        }
      })
    ];
    
    //get plans for tiers
    const chatPlans = [
      ...await queryInterface.select('', 'plans', {
        where: {
          tierId: chatPlanTiers[0].id
        }
      }),
      ...await queryInterface.select('', 'plans', {
        where: {
          tierId: chatPlanTiers[1].id
        }
      })
    ];

    const planTiers = await queryInterface.select('', 'plan_tiers', {
      where: {
        name: 'Basic'
      }
    });

    const plans = await queryInterface.select('', 'plans', {
      where: {
        tierId: planTiers[0].id
      }
    });

    const planLimits = await queryInterface.select('', 'plan_limits', {
      where: {
        planId: plans[0].id
      }
    });

    for (const planLimit of planLimits) {
      await queryInterface.bulkInsert('plan_limits', [{
        planId: chatPlans[0].id,
        limitId: planLimit.limitId,
        value: planLimit.value,
        createdAt: new Date(),
        updatedAt: new Date()
      }]);

      await queryInterface.bulkInsert('plan_limits', [{
        planId: chatPlans[1].id,
        limitId: planLimit.limitId,
        value: planLimit.value,
        createdAt: new Date(),
        updatedAt: new Date()
      }]);
    }

    // const chatFreePlanTierId = await queryInterface.bulkInsert('plan_tiers', [{
    //   name: 'ChatFree'
    // }], {});

    // const chatLitePlanTierId = await queryInterface.bulkInsert('plan_tiers', [{
    //   name: 'ChatLite'
    // }], {});

    // for (const planFeature of planFeatures) {
    //   await queryInterface.bulkInsert('plan_features', [{
    //     tierId: chatFreePlanTierId,
    //     featureId: planFeature.featureId,
    //     isEnabled: planFeature.isEnabled,
    //     createdAt: new Date(),
    //     updatedAt: new Date()
    //   }]);

    //   await queryInterface.bulkInsert('plan_features', [{
    //     tierId: chatLitePlanTierId,
    //     featureId: planFeature.featureId,
    //     isEnabled: planFeature.isEnabled,
    //     createdAt: new Date(),
    //     updatedAt: new Date()
    //   }]);
    // }
  },
  down: (queryInterface, Sequelize) => {
  }
};
