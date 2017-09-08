'use strict';

module.exports = {
  up: function (queryInterface, Sequelize) {
    queryInterface.bulkInsert('plans',
      [{ id: 12, name: 'enterprise',  price: 1, createdAt:new Date(),updatedAt:new Date()}]);

    queryInterface.select('', 'limits', {where: {name: 'responses'}}).then(limit => {
      if (limit && limit.length) {
        let limitId = limit[0].id;
        queryInterface.bulkInsert('plan_limits',
          [{planId : 12, limitId, value: 999999999, createdAt:new Date(),updatedAt:new Date()}]);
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
