'use strict';

module.exports = {
  up: function (queryInterface, Sequelize) {
    return Promise.all([
      queryInterface.bulkInsert('plan_tiers', [
        {
          name: 'Free'
        },
        {
          name: 'Basic'
        },
        {
          name: 'Premium'
        },
        {
          name: 'Pro'
        },
        {
          name: 'Conference'
        },
        {
          name: 'Presentation'
        },
        {
          name: 'Conference Plus'
        },
        {
          name: 'Web Only'
        },
        {
          name: 'noPlan'
        },
        {
          name: 'enterprise'
        },
      ]),
      queryInterface.bulkInsert('plan_locations',[
        {
          name: 'us',
        },
        {
          name: 'ca',
        },
        {
          name: 'gb',
        }
      ]),
      queryInterface.bulkInsert('plan_user_statuses',[
        {
          name: 's',
        },
        {
          name: 'np',
        },
        {
          name: 'c',
        },
        {
          name: 'edu',
        }
      ]),
      queryInterface.bulkInsert('plan_lengths',[
        {
          name: 'month',
        },
        {
          name: 'year',
        }
      ]),
    ]);
  },
  down: function (queryInterface, Sequelize) {}
};
