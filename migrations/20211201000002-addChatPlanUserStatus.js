'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.bulkInsert('plan_user_statuses', [{
      name: 'chat'
    }], {});
  },
  down: (queryInterface, Sequelize) => {
  }
};
