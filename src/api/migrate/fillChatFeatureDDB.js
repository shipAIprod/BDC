import connection from '../../modules/DDBConnection';
import User from '../../models/user';

let submittedJobs = false;
const userUpdates = [];
const processLimit = {
  local: 10,
  staging: 30,
  prod: 100
};
let processerHandle;

function processUpdates() {
  let i = 0;
  while (userUpdates.length && i++ < processLimit[process.env.NODE_ENV]) {
    connection.update(userUpdates.pop(), (err, data) => {
      if (err) {
        console.error("Unable to add chatEnabled feature", err);
      }
    });
  }
  console.log('Adding chatEnabled feature: Remaining', userUpdates.length);
  if (submittedJobs && !userUpdates.length) {
    clearInterval(processerHandle);
    console.log('Add all chatEnabled feature for all users');
  }
}

export default async (req, res) => {
  try {
    const users = await User.findAll();
    if (!users) {
      res.status(404).end();
    }
    processerHandle = setInterval(processUpdates, 200);
    res.status(200).end();
    for (const user of users) {
      const params = {
        TableName: 'user-info',
        Key: {
          userId: +user.id
        },
        UpdateExpression: `SET chatEnabled = :chatEnabled`,
        ExpressionAttributeValues: {
          ':chatEnabled': false
        },
        ReturnValues: "ALL_NEW"
      };
      userUpdates.push(params);
    }
    submittedJobs = true;
  } catch (e) {
    console.log('Add chatEnabled to user-info table', e);
    next(e);
  }
};