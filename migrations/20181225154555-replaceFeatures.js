'use strict';

const now = new Date().toISOString().slice(0, 19).replace('T', ' ');

module.exports = {
  up: function (queryInterface, Sequelize) {
    return queryInterface.addColumn(
      'features',
      'extra',
      {
        type: Sequelize.BOOLEAN,
        defaultValue: false
      }
    )
    .then(() =>
      queryInterface.sequelize.query(`
        DELETE FROM plan_features
      `)
    )
    .then(() =>
      queryInterface.sequelize.query(`
        DELETE FROM features
      `)
    )
    .then(() =>
      queryInterface.sequelize.query(`
        ALTER TABLE features AUTO_INCREMENT = 1
      `)
    )
    .then(() =>
      queryInterface.bulkInsert('features', [
        {
          name: 'unlimitedQs',
          displayName: 'Unlimited questions',
          extra: false
        },
        {
          name: 'smsVote',
          displayName: 'Text to vote (SMS)',
          extra: false
        },
        {
          name: 'webVote',
          displayName: 'Online polling (Web)',
          extra: false
        },
        {
          name: 'PPTIntegration',
          displayName: 'Powerpoint integration',
          extra: false
        },
        {
          name: 'allQsTypes',
          displayName: 'All question types',
          extra: true
        },
        {
          name: 'qa',
          displayName: 'Q&A',
          extra: true
        },
        {
          name: 'moderation',
          displayName: 'Moderate questions',
          extra: true
        },
        {
          name: 'analytics',
          displayName: 'Event analytics',
          extra: true
        },
        {
          name: 'unlimitedSurveys',
          displayName: 'Unlimited surveys',
          extra: true
        },
        {
          name: 'exports',
          displayName: 'Data exports',
          extra: false
        },
        {
          name: 'branding',
          displayName: 'Event branding',
          extra: true
        },
        {
          name: 'manager',
          displayName: 'Dedicated event manager',
          extra: false
        },
        {
          name: 'helpCenter',
          displayName: 'Help center',
          extra: true
        },
        {
          name: 'emailSupport',
          displayName: 'Email support',
          extra: true
        },
        {
          name: 'phoneSupport',
          displayName: 'Phone support',
          extra: true
        }
      ])
    );
  },
  down: function (queryInterface, Sequelize) {}
};
