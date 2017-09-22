'use strict';

const records = [
  {internalId: 'free', name: 'Free'},
  {internalId: 'basic', name: 'Basic'},
  {internalId: 'premium', name: 'Premium'},
  {internalId: 'pro', name: 'Pro'},
  {internalId: 'conf', name: 'Conference'},
  {internalId: 'presentation', name: 'Presentation'},
  {internalId: 'conf_plus', name: 'Conference Plus'},
  {internalId: 'web_only', name: 'Web Only'},
  {internalId: 'enterprise', name: 'enterprise'}
];

module.exports = {
  up: function(queryInterface, Sequelize) {
    const promises = records.map((r) => queryInterface.sequelize.query(`
          UPDATE plans
          SET internalId = :internalId
          WHERE name = :name
        `, {
          replacements: r
      }));
      return Promise.all(promises);
  },
  down: function(queryInterface, Sequelize) {
  }
};

