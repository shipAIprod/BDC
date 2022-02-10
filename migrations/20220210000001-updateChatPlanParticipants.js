'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    //get plan_tier by name 'ChatFree'
    const [chatPlanTier] = await queryInterface.select('', 'plan_tiers', {
      where: {
        name: 'ChatFree'
      }
    });

    //get limit by name 'participants'
    const [limit] = await queryInterface.select('', 'plan_tiers', {
      where: {
        name: 'participants'
      }
    });

    //get plan for tier
    const [chatPlan] = await queryInterface.select('', 'plans', {
      where: {
        tierId: chatPlanTier.id
      }
    });

    await queryInterface.sequelize.query(`
      UPDATE
        plan_limits
      SET
        value = 10
      WHERE
        planId = ${chatPlan.id} AND limitId = ${limit.id}
    `);
  },
  down: (queryInterface, Sequelize) => {
  }
};
