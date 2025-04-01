'use strict';

module.exports = {
  up: async function(queryInterface, Sequelize) {
    // Get responses limit
    const [limit] = await queryInterface.select(null, 'limits', {
      where: { name: 'responses' }
    });

    // Get Plus tier ID
    const [plusTier] = await queryInterface.select(null, 'plan_tiers', {
      where: { name: 'Engage Plus' }
    });
    // Get plans ids with Plus tier
    const plusPlans = await queryInterface.select(null, 'plans', {
      where: { tierId: plusTier.id }
    });
    // Update plan_limits for each plus plan
    for (const plan of plusPlans) {
      await queryInterface.bulkUpdate('plan_limits', { value: 2500 }, { planId: plan.id, limitId: limit.id });
    }
  },

  down: async function(queryInterface, Sequelize) {  }
};