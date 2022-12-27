'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.bulkInsert('plan_tiers', [{
      name: 'ChatFreeExpired'
    }], {});
  },

  async down(queryInterface, Sequelize) {
  }
};
