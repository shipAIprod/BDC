'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    const existingChatPlusTier = await queryInterface.select('', 'plan_tiers', {
      where: {
        name: 'ChatPlus'
      }
    });

    if (existingChatPlusTier.length === 0) {
      await queryInterface.bulkInsert('plan_tiers', [{
        name: 'ChatPlus'
      }], {});
    }
  },
  down: (queryInterface, Sequelize) => {
  }
};
