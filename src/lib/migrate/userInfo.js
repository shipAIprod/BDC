import connection from '../../modules/DDBConnection';
import BallotError from '../../lib/errors/BallotError';
import User from '../../models/user';

let submittedJobs = false;
const userUpdates = [];
const processLimit = {
  local: 10,
  staging: 40,
  prod: 100
};
let processerHandle;

function processUpdates() {
  let i = 0;
  while (userUpdates.length && i++ < processLimit[process.env.NODE_ENV]) {
    connection.update(userUpdates.pop(), (err, data) => {
      if (err) {
        console.error("Unable to add accountName", err);
      }
    });
  }
  console.log('AccountNames remaining: Remaining', userUpdates.length);
  if (submittedJobs && !userUpdates.length) {
    clearInterval(processerHandle);
    console.log('addAccountNames: Processed user updates');
  }
}

export const addAccountNames = async () => {
  try {
    const users = await User.findAll();
    if (!users) {
      throw new Error('users not found');
    }

    processerHandle = setInterval(processUpdates, 250);
    users.forEach((user) => {
      const accountName = user.accountName;
      if (accountName) {
        const params = {
          TableName: 'user-info',
          Key: {
            userId: +user.id
          },
          UpdateExpression: "set accountName = :accountName",
          ExpressionAttributeValues: {
            ":accountName": accountName
          },
          ReturnValues: "ALL_NEW"
        };
        userUpdates.push(params);
      }
    });
    submittedJobs = true;
  } catch (e) {
    throw new BallotError({ message: e, id: 'MIGRATION_ADD_ACCOUNT', statusCode: 500 });
  }
};
