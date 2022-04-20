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

    await queryInterface.sequelize.query(`
      UPDATE
        plans
      SET
        lengthId = 1
      WHERE
        id = ${chatPlans[0].id} OR id = ${chatPlans[1].id}
    `);
  },
  down: (queryInterface, Sequelize) => {
  }
};
