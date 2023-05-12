import connection from '../../modules/DDBConnection';
import database from '../../lib/database';
import Sequelize from 'sequelize';
import { isFree } from '../../lib/plans';

let submittedJobs = false;
const userUpdates = [];
const processLimit = {
  local: 10,
  staging: 30,
  prod: 100,
  preprod: 100
};
let processerHandle;

const processUpdates = () => {
  let i = 0;
  while (userUpdates.length && i++ < processLimit[process.env.NODE_ENV]) {
    connection.update(userUpdates.pop(), (err, data) => {
      if (err) {
        console.error('Unable to add chat video and audio calls feature', err);
      }
    });
  }
  console.log('Adding chat video and audio calls feature: Remaining', userUpdates.length);
  if (submittedJobs && !userUpdates.length) {
    clearInterval(processerHandle);
    console.log('Add all chat video and audio calls feature for all users');
  }
};

const getUserPlan = async (userId) => {
  const userPlan = await database.query(`
    SELECT planId, price, recurringPrice FROM auth_user au JOIN plans p ON au.planId = p.id WHERE userId = ${userId}
  `, { type: Sequelize.QueryTypes.SELECT });
  return userPlan[0];
};

export default async (req, res, next) => {
  try {
    let ExclusiveStartKey;
    const users = [];

    do {
      const { Items, LastEvaluatedKey } = await connection.scan({
        TableName: 'user-info',
        ExclusiveStartKey
      }).promise();

      users.push(...Items);

      ExclusiveStartKey = LastEvaluatedKey;
    } while (ExclusiveStartKey);

    if (users.length === 0) {
      return res.sendStatus(404);
    }
    processerHandle = setInterval(processUpdates, 200);
    res.sendStatus(200);
    for (const user of users) {
      if (isNaN(+user.userId)) {
        console.log(`user.userId is NaN for user ${user.userId}`);
        continue;
      }

      let hasChatEnabled = false;
      const userPlan = await getUserPlan(+user.userId);
      if (userPlan && user.chat && !isFree(userPlan)) {
        hasChatEnabled = true;
      }

      const params = {
        TableName: 'user-info',
        Key: {
          userId: +user.userId
        },
        UpdateExpression: `SET chatVideoEnabled = :chatVideoEnabled, chatAudioEnabled = :chatAudioEnabled`,
        ExpressionAttributeValues: {
          ':chatVideoEnabled': hasChatEnabled,
          ':chatAudioEnabled': hasChatEnabled
        },
        ReturnValues: 'ALL_NEW'
      };
      userUpdates.push(params);
    }
    submittedJobs = true;
  } catch (e) {
    console.log('Add chat video and audio calls to user-info table', e);
    next(e);
  }
};