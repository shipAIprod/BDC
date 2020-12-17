'use strict';

const ddb = require('../src/api/migrate/DDBConnection');

const processLimit = 100;
let userUpdates = [];
let processerHandle;
let submittedJobs = false;
let resolve;
let reject;

async function processUpdates() {
  let i = 0;
  while (userUpdates.length && i++ < processLimit) {
    try {
      await ddb.update(userUpdates.pop()).promise();
    } catch (e) {
      return reject(e);
    }
  }
  console.log('Adding user planId: Remaining', userUpdates.length);
  if (submittedJobs && !userUpdates.length) {
    clearInterval(processerHandle);
    console.log('Add all user planIds');
    return resolve();
  }
}

module.exports = {
  up: async (queryInterface, Sequelize) =>
    new Promise(async (y, n) => {
      resolve = y;
      reject = n;
      const users = await queryInterface.select('', 'auth_user');
      processerHandle = setInterval(processUpdates, 1000);
      userUpdates = users.map(({ userId, planId }) => ({
        TableName: 'user-info',
        Key: {
          userId: +userId
        },
        UpdateExpression: 'SET planId = :planId',
        ExpressionAttributeValues: {
          ':planId': planId,
        },
        ReturnValues: 'ALL_NEW'
      }));
      submittedJobs = true;
    }),

  down: (queryInterface, Sequelize) => {
  }
};
