'use strict';

module.exports = {
  up: (queryInterface, Sequelize) =>
    queryInterface.bulkInsert('appsumo_plans', [
      {
        name: 'Web Basic',
        numCodes: 1,
        numUsers: 1,
        responses: 2000,
        price: 59
      },
      {
        name: 'Web Pro',
        numCodes: 2,
        numUsers: 3,
        responses: 3500,
        price: 118
      },
      {
        name: 'Web Pro+',
        numCodes: 3,
        numUsers: 5,
        responses: 6000,
        price: 177
      },
      {
        name: 'Web Conference',
        numCodes: 4,
        numUsers: 10,
        responses: 10000,
        price: 236
      },
      {
        name: 'Web Conference+',
        numCodes: 5,
        numUsers: 20,
        responses: 15000,
        price: 295
      }
    ]),

  down: (queryInterface, Sequelize) => {}
};
