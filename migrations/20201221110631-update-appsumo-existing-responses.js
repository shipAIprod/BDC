'use strict';

const { Op } = require('sequelize');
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

      const admins = await queryInterface.select('', 'auth_user', {
        where: {
          source: 'appsumo.admin'
        }
      });
      processerHandle = setInterval(processUpdates, 2000);
      for (const admin of admins) {
        const redeemedCodes = await queryInterface.select('', 'appsumo_codes', {
          where: {
            redeemingUserId: admin.userId
          }
        });
        const plan = await queryInterface.select('', 'appsumo_plans', {
          where: {
            numCodes: redeemedCodes.length
          }
        });
        !plan[0] && reject();
        const users = (await queryInterface.select('', 'invites', {
          where: {
            isDeleted: false,
            userId: admin.userId,
            invitedUserId: {
              [Op.ne]: null
            }
          }
        })).map(({ invitedUserId: userId }) => userId);
        users.push(admin.userId);

        const responses = plan[0].responses / users.length;
        for (const userId of users) {
          userUpdates.push({
            TableName: 'user-info',
            Key: {
              userId: +userId
            },
            UpdateExpression: 'SET planLimit = :limit',
            ExpressionAttributeValues: {
              ':limit': responses,
            },
            ReturnValues: 'ALL_NEW'
          });
        }
      }
      submittedJobs = true;
    }),

  down: (queryInterface, Sequelize) => {

  }
};
