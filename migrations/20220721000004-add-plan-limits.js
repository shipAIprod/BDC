'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    // const chatLitePlanTier = await queryInterface.select('', 'plan_tiers', {
    //   where: {
    //     name: 'ChatLite'
    //   }
    // });

    // const chatPlusTier = await queryInterface.select('', 'plan_tiers', {
    //   where: {
    //     name: 'ChatPlus'
    //   }
    // });

    // const chatLitePlan = await queryInterface.select('', 'plans', {
    //   where: {
    //     tierId: chatLitePlanTier[0].id
    //   }
    // });

    // const chatPlusPlan = await queryInterface.select('', 'plans', {
    //   where: {
    //     tierId: chatPlusTier[0].id
    //   }
    // });

    // const chatLitePlanLimits = await queryInterface.select('', 'plan_limits', {
    //   where: {
    //     planId: chatLitePlan[0].id
    //   }
    // });

    // for (const planLimit of chatLitePlanLimits) {
    //   await queryInterface.bulkInsert('plan_limits', [{
    //     planId: chatLitePlan[0].id,
    //     limitId: planLimit.limitId,
    //     value: planLimit.value,
    //     createdAt: new Date(),
    //     updatedAt: new Date()
    //   }]);

    //   await queryInterface.bulkInsert('plan_limits', [{
    //     planId: chatPlusPlan[0].id,
    //     limitId: planLimit.limitId,
    //     value: planLimit.value,
    //     createdAt: new Date(),
    //     updatedAt: new Date()
    //   }]);
    // }
  },
  down: (queryInterface, Sequelize) => {
  }
};
