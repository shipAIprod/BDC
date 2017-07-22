'use strict';

module.exports = {
  up: function (queryInterface, Sequelize) {
    const priceToFeatureEnabled = {0: {
      'smsVoting': true,
      'unlimitedPolls': true,
    }, 9: {
      'smsVoting': true,
      'unlimitedPolls': true,
    }, 29: {
      'smsVoting': true,
      'unlimitedPolls': true,
    }, 79: {
      'smsVoting': true,
      'unlimitedPolls': true,
      'EventBranding': true,
    }, 199: {
      'smsVoting': true,
      'unlimitedPolls': true,
      'EventBranding': true,
      'phoneSupport': true,
      'apiAccess': true,
    }, 399: {
      'smsVoting': true,
      'unlimitedPolls': true,
      'EventBranding': true,
      'phoneSupport': true,
      'apiAccess': true,
    }};

    queryInterface.select('', 'features', {}).then(features => {
      if (features && features.length) {

        queryInterface.select('', 'plans', {order: ['id']}).then(plans => {
          if (plans && plans.length) {
            for (let i = 0; i < plans.length; i++) {
              for (let j = 0; j < features.length; j++) {
                let plan = plans[i];
                let feature = features[j];
                queryInterface.bulkInsert('plan_features',
                  [{
                    planId: plan.id,
                    featureId: feature.id,
                    isEnabled: !!priceToFeatureEnabled[plan.price][feature.name],
                    createdAt: new Date(),
                    updatedAt: new Date()
                  }]);
              }
            }
          } 
        });
      }
    });



	// queryInterface.bulkInsert('plans',
     //    [{name : 'responses', displayName: 'Responses', createdAt:new Date(),updatedAt:new Date()}]);
    /*
      Add altering commands here.
      Return a promise to correctly handle asynchronicity.

      Example:
      return queryInterface.createTable('users', { id: Sequelize.INTEGER });
    */
  },

  down: function (queryInterface, Sequelize) {
    /*
      Add reverting commands here.
      Return a promise to correctly handle asynchronicity.

      Example:
      return queryInterface.dropTable('users');
    */
  }
};
