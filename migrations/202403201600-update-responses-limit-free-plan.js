'use strict';

module.exports = {
  up: async function(queryInterface, Sequelize) {
    // Get responses limit
    const [limit] = await queryInterface.select(null, 'limits', {
      where: { name: 'responses' }
    });

    // Get Engage tier ID
    const [engageTier] = await queryInterface.select(null, 'plan_tiers', {
      where: { name: 'Engage' }
    });
    // Get plans ids with Plus tier
    const engagePlans = await queryInterface.select(null, 'plans', {
      where: { tierId: engageTier.id }
    });
    // Update plan_limits for each engage plan
    for (const plan of engagePlans) {
      await queryInterface.bulkUpdate('plan_limits', { value: 150 }, { planId: plan.id, limitId: limit.id });
    }

    // Get Web Only tier ID
    const [webOnlyTier] = await queryInterface.select(null, 'plan_tiers', {
      where: { name: 'Web Only' }
    });
    // Get plans ids with Web Only tier
    const webOnlyPlans = await queryInterface.select(null, 'plans', {
      where: { tierId: webOnlyTier.id }
    });
    // Update plan_limits for each web only plan
    for (const plan of webOnlyPlans) {
      await queryInterface.bulkUpdate('plan_limits', { value: 150 }, { planId: plan.id, limitId: limit.id });
    }
  },

  down: async function(queryInterface, Sequelize) {  }
};