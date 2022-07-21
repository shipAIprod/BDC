'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    const chatLitePlanTier = await queryInterface.select('', 'plan_tiers', {
      where: {
        name: 'ChatLite'
      }
    });

    const chatLitePlanLimits = await queryInterface.select('', 'plan_limits', {
      where: {
        tierId: chatLitePlanTier[0].id
      }
    });

    const chatPlusTier = await queryInterface.select('', 'plan_tiers', {
      where: {
        name: 'ChatPlus'
      }
    });

    for (const planLimit of chatLitePlanLimits) {
      await queryInterface.bulkInsert('plan_limits', [{
        planId: chatPlusTier[0].id,
        limitId: planLimit.limitId,
        value: planLimit.value,
        createdAt: new Date(),
        updatedAt: new Date()
      }]);
    }
  },
  down: (queryInterface, Sequelize) => {
  }
};
