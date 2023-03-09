'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.bulkInsert('plan_tiers', [{
      name: 'ChatFreeExpired'
    }], {});

    const [chatFreeExpired] = await queryInterface.select('', 'plan_tiers', {
      where: {
        name: 'ChatFreeExpired'
      }
    });

    await queryInterface.bulkInsert('plans', [{
      price: 0,
      tierId: chatFreeExpired.id,
      locationId: 1,
      userStatusId: 5,
      lengthId: 1,
      recurringPrice: 0,
      mediumId: 3,
      createdAt: new Date(),
      updatedAt: new Date()
    }]);

    await queryInterface.bulkInsert('plan_limits', [{
      planId: chatFreeExpired.id,
      limitId: 1,
      value: 0,
      createdAt: new Date(),
      updatedAt: new Date()
    }]);
  },

  async down(queryInterface, Sequelize) {
  }
};
