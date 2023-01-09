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
      userStatusId: 1,
      lengthId: 1,
      recurringPrice: 0,
      mediumId: 2,
      createdAt: new Date(),
      updatedAt: new Date()
    }]);
  },

  async down(queryInterface, Sequelize) {
  }
};
