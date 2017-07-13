'use strict';

module.exports = {
  up: function (queryInterface, Sequelize) {

	queryInterface.bulkInsert('plans',
      [{name : 'Free', price: 0, createdAt:new Date(),updatedAt:new Date()},
      {name : 'Basic', price: 9, createdAt:new Date(),updatedAt:new Date()},
      {name : 'Premium', price: 29, createdAt:new Date(),updatedAt:new Date()},
      {name : 'Presentation', price: 79, createdAt:new Date(),updatedAt:new Date()},
      {name : 'Conference', price: 199, createdAt:new Date(),updatedAt:new Date()},
      {name : 'Conference Plus', price: 399, createdAt:new Date(),updatedAt:new Date()}])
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
