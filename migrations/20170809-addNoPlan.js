'use strict';

module.exports = {
  up: function (queryInterface, Sequelize) {
    console.log('starting **********************');
    const responsesByPrice = {0: 50, 9: 100, 29: 300, 79: 1000, 199: 3000, 399: 7000};

	queryInterface.bulkInsert('plans',
                [{ name: 'noPlan',  price: 0, createdAt:new Date(),updatedAt:new Date()}]);

    queryInterface.select('', 'limits', {where: {name: 'responses'}}).then(limit => {
      if (limit && limit.length) {
        let limitId =limit[0].id;
        queryInterface.select('', 'plans', {where: {name: 'noPlan'}}).then(plans => {
          if (plans && plans[0]) {
            
              queryInterface.bulkInsert('plan_limits',
                [{planId : plans[0].id, limitId, value: 50, createdAt:new Date(),updatedAt:new Date()}]);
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
