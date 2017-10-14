'use strict';

module.exports = {
  up: function(queryInterface, Sequelize) {
    queryInterface.sequelize.query(`
    	DELETE FROM plan_features WHERE featureId = 3
    `);
    queryInterface.sequelize.query(`
      DELETE FROM features WHERE name = 'EventBranding'
    `);
    queryInterface.sequelize.query(`
      UPDATE features SET displayName = 'Unlimited Polls for 30 Days'
      WHERE name = 'unlimitedPolls'
    `);
  },
  down: function (queryInterface, Sequelize) {}
};