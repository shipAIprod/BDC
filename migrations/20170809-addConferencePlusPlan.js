'use strict';

module.exports = {
  up: function (queryInterface, Sequelize) {
    console.log('starting **********************');

	queryInterface.bulkInsert('plans',
                [{ id: 7, name: 'Conference Plus', price: 399, createdAt:new Date(),updatedAt:new Date()}]);

    queryInterface.select('', 'limits', {where: {name: 'responses'}}).then(limit => {
      if (limit && limit.length) {
        let limitId = limit[0].id;
        queryInterface.select('', 'plans', {where: {name: 'Conference Plus'}}).then(plans => {
          if (plans && plans[0]) {

              queryInterface.bulkInsert('plan_limits',
                [{planId : plans[0].id, limitId, value: 7000, createdAt:new Date(),updatedAt:new Date()}]);
          }
          console.log(plans);
        });
      }
    });
    queryInterface.select('', 'features').then(features => {
      if (features && features.length) {
        //let limitId = limit[0].id;
        queryInterface.select('', 'plans', {where: {name: 'Conference Plus'}}).then(plans => {
          if (plans && plans[0]) {
            for (let i = 0; i < features.length; i++) {
                let feature = features[i];
                queryInterface.bulkInsert('plan_features',
                  [{
                    planId: plans[0].id,
                    featureId: feature.id,
                    isEnabled: 1,
                    createdAt: new Date(),
                    updatedAt: new Date()
                  }]);
              }
          }
          console.log(plans);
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
