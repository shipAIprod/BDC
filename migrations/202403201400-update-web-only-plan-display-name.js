'use strict';

module.exports = {
  up: async function(queryInterface, Sequelize) {
    await queryInterface.bulkUpdate('plan_tiers',
      { displayName: 'Free Trial' },
      { name: 'Web Only' }
    );
  },

  down: async function(queryInterface, Sequelize) {
    await queryInterface.bulkUpdate('plan_tiers',
      { displayName: '' },
      { name: 'Free Trial' }
    );
  }
};