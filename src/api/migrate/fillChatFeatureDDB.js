import connection from '../../modules/DDBConnection';
import User from '../../models/user';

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
        console.error('Unable to add chat feature', err);
      }
    });
  }
  console.log('Adding chat feature: Remaining', userUpdates.length);
  if (submittedJobs && !userUpdates.length) {
    clearInterval(processerHandle);
    console.log('Add all chat feature for all users');
  }
};

export default async (req, res) => {
  try {
    const users = await User.findAll();
    if (!users) {
      res.sendStatus(404);
    }
    processerHandle = setInterval(processUpdates, 200);
    res.sendStatus(200);
    for (const user of users) {
      const params = {
        TableName: 'user-info',
        Key: {
          userId: +user.id
        },
        UpdateExpression: `SET chat = :chatEnabled`,
        ExpressionAttributeValues: {
          ':chatEnabled': false
        },
        ReturnValues: 'ALL_NEW'
      };
      userUpdates.push(params);
    }
    submittedJobs = true;
  } catch (e) {
    console.log('Add chat to user-info table', e);
    next(e);
  }
};