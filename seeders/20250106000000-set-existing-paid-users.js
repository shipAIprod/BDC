'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    // Get free plan IDs dynamically from database
    // Based on ballot-trigger logic: freeTierId = 1, webOnlyPlanId = 8
    const [freeTierPlans] = await queryInterface.sequelize.query(
      "SELECT id FROM plans WHERE tierId = 1",
      { type: Sequelize.QueryTypes.SELECT }
    );

    const [chatFreePlan] = await queryInterface.sequelize.query(
      "SELECT p.id FROM plans p JOIN plan_tiers pt ON p.tierId = pt.id WHERE pt.name = 'ChatFree' LIMIT 1",
      { type: Sequelize.QueryTypes.SELECT }
    );

    const [chatFreeExpiredPlan] = await queryInterface.sequelize.query(
      "SELECT p.id FROM plans p JOIN plan_tiers pt ON p.tierId = pt.id WHERE pt.name = 'ChatFreeExpired' LIMIT 1",
      { type: Sequelize.QueryTypes.SELECT }
    );

    // Build free plan IDs array
    const freePlanIds = [1, 8]; // Hardcoded: planId 1 (tierId 1) and planId 8 (webOnlyPlanId)
    if (freeTierPlans && freeTierPlans.length > 0) {
      freeTierPlans.forEach((plan) => freePlanIds.push(plan.id));
    }
    if (chatFreePlan) freePlanIds.push(chatFreePlan.id);
    if (chatFreeExpiredPlan) freePlanIds.push(chatFreeExpiredPlan.id);

    console.log('Free plan IDs found:', freePlanIds);

    // Set isPaidUser = true for users who:
    // 1. Have a planId that is NOT in the free plans list, OR
    // 2. Have a stripeSubscriptionId (regardless of planId)
    const freePlanIdsStr = freePlanIds.join(',');

    await queryInterface.sequelize.query(`
      UPDATE auth_user au
      LEFT JOIN user_settings us ON au.userId = us.userId
      SET au.isPaidUser = TRUE
      WHERE (
        au.planId NOT IN (${freePlanIdsStr})
        OR us.stripeSubscriptionId IS NOT NULL
      )
      AND au.isPaidUser = FALSE
    `);

    console.log('✅ Updated existing paid users with isPaidUser flag');
  },

  async down(queryInterface, Sequelize) {
    // Reset all isPaidUser flags to false
    await queryInterface.sequelize.query(`
      UPDATE auth_user SET isPaidUser = FALSE
    `);

    console.log('✅ Reset all isPaidUser flags to false');
  }
};
