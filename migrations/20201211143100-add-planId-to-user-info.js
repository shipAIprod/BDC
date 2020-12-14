'use strict';

const ddb = require('../src/api/migrate/DDBConnection');

const userUpdates = [];
const processLimit = 100;
let processerHandle;
let submittedJobs = false;

function processUpdates(y, n) {
  let i = 0;
  while (userUpdates.length && i++ < processLimit) {
    ddb.update(userUpdates.pop(), (err, data) => {
      if (err) {
        return n(err);
      }
    });
  }
  console.log('Adding user planId: Remaining', userUpdates.length);
  if (submittedJobs && !userUpdates.length) {
    clearInterval(processerHandle);
    console.log('Add all user planIds');
    return y();
  }
}

module.exports = {
  up: async (queryInterface, Sequelize) => {
    return new Promise(async (y, n) => {
      const users = await queryInterface.select('', 'auth_user');
      processerHandle = setInterval(() => {
        processUpdates(y, n);
      }, 200);
      for (const user of users) {
        const params = {
          TableName: 'user-info',
          Key: {
            userId: +user.userId
          },
          UpdateExpression: 'SET planId = :planId',
          ExpressionAttributeValues: {
            ':planId': user.planId,
          },
          ReturnValues: 'ALL_NEW'
        }
        userUpdates.push(params);
      }
      submittedJobs = true;
    });
  },

  down: (queryInterface, Sequelize) => {
    /*
      Add reverting commands here.
      Return a promise to correctly handle asynchronicity.

      Example:
      return queryInterface.dropTable('users');
    */
  }
};
