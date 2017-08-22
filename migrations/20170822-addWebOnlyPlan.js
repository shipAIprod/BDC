'use strict';

module.exports = {
  up: function (queryInterface, Sequelize) {
    queryInterface.bulkInsert('plans',
      [{ id: 8, name: 'Web Only',  price: 0, createdAt:new Date(),updatedAt:new Date()}]);

    queryInterface.select('', 'limits', {where: {name: 'responses'}}).then(limit => {
      if (limit && limit.length) {
        let limitId = limit[0].id;
        queryInterface.bulkInsert('plan_limits',
          [{planId : 8, limitId, value: 50, createdAt:new Date(),updatedAt:new Date()}]);
      }
    });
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
