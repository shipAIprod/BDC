import connection from '../../modules/DDBConnection';
import BallotError from '../../lib/errors/BallotError';
import * as webPollLib from '../../lib/webPoll';
import User from '../../models/user';

let submittedJobs = false;
const userUpdates = [];
const processLimit = {
  local: 10,
  staging: 40,
  preprod: 40,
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
  console.log('Account remaining: Remaining', userUpdates.length);
  if (submittedJobs && !userUpdates.length) {
    clearInterval(processerHandle);
    console.log('Processed user updates');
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

const getActivePollIds = async (ExclusiveStartKey) => {
  try {
    let params = {
      TableName: 'active-poll-ids'
    };
    if (ExclusiveStartKey) {
      params.ExclusiveStartKey = ExclusiveStartKey;
    }
    return await connection.scan(params).promise();
  } catch (e) {
    throw new BallotError({ message: e, id: 'GET_ACTIVE_POLL_IDS', statusCode: 500 });
  }
};

const updateLastActiveTemplate = (activePollIds) => {
  activePollIds.forEach(async (activePoll) => {
    const { templateName = '' } = await webPollLib.getByPollId(activePoll.pollId) || {};
    if (templateName) {
      const params = {
        TableName: 'user-info',
        Key: {
          userId: +activePoll.userId
        },
        UpdateExpression: 'SET lastActiveTemplate = :lastActiveTemplate, lastWebPollId = :lastWebPollId',
        ExpressionAttributeValues: {
          ":lastActiveTemplate": templateName,
          ":lastWebPollId": activePoll.pollId
        },
        ReturnValues: 'ALL_NEW'
      };
      userUpdates.push(params);
    }
  });
};

export const setLastActiveTemplate = async (ExclusiveStartKey) => {
  try {
    const activePollIds = await getActivePollIds(ExclusiveStartKey);
    activePollIds.Items.length && updateLastActiveTemplate(activePollIds.Items);
    activePollIds.LastEvaluatedKey && (await setLastActiveTemplate(activePollIds.LastEvaluatedKey));
    if (!ExclusiveStartKey) {
      processerHandle = setInterval(processUpdates, 250);
      submittedJobs = true;
    }
  } catch (e) {
    throw new BallotError({ message: e, id: 'MIGRATION_SET_LAST_ACTIVE_TEMPLATE', statusCode: 500 });
  }
};