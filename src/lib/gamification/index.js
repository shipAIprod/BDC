import ddb from '../../modules/DDBConnection';
import BallotError from '../errors/BallotError';
import { wait } from '../../lib/utils';
import controls from '../../controllers/gamification';

const batchItemLimit = 25;

const getGamificationDataByAccountName = (accountName, tableName, ExclusiveStartKey) => {
  try {
    let params = {
      TableName: tableName,
      IndexName: 'account-name-index',
      KeyConditionExpression: 'accountName = :accountName',
      ExpressionAttributeValues: {
        ':accountName': accountName
      }
    };
    if (ExclusiveStartKey) {
      params.ExclusiveStartKey = ExclusiveStartKey;
    }
    return ddb.query(params).promise();
  } catch (e) {
    throw new BallotError({ message: e, id: `GET_DATA_FROM_${tableName}`, statusCode: 500 });
  }
};

const removeBulk = async (data, table, [key1, key2]) => {
  try {
    if (!data.length) {
      return;
    }
    const recordsToRemove = data.splice(0, batchItemLimit);
    const getKey = (item) =>
      (key1 && key2 ?
        {
          [key1]: item[key1],
          [key2]: item[key2]
        } :
        {
          [key1]: item[key1]
        });
    const items = recordsToRemove.map((item) =>
      ({
        DeleteRequest: {
          Key: getKey(item)
        }
      })
    );
    await ddb.batchWrite({
      RequestItems: {
        [table]: items
      }
    }).promise();
    await wait();
    await removeBulk(data, table, [key1, key2]);
  } catch (e) {
    throw new BallotError({ message: e, id: 'REMOVE_FROM_${table}', statusCode: 500 });
  }
};

const removeAllVoters = async (accountName, ExclusiveStartKey) => {
  try {
    const table = `serverless-authentication-users-${process.env.SLS_ENV}`;
    const voters = await getGamificationDataByAccountName(accountName, table, ExclusiveStartKey);
    voters.Items.length && await removeBulk(voters.Items, table, ['userId']);
    if (voters.LastEvaluatedKey) {
      return removeAllVoters(accountName, voters.LastEvaluatedKey);
    }
  } catch (e) {
    throw new BallotError({
      message: e,
      id: 'REMOVE_ALL_VOTERS',
      statusCode: 500
    });
  }
};

const removeVoteLogs = async (accountName, ExclusiveStartKey) => {
  try {
    const logs = await getGamificationDataByAccountName(accountName, 'vote-logs', ExclusiveStartKey);
    logs.Items.length && await removeBulk(logs.Items, 'vote-logs', ['voterId', 'voteId']);
    if (logs.LastEvaluatedKey) {
      return removeVoteLogs(accountName, logs.LastEvaluatedKey);
    }
  } catch (e) {
    throw new BallotError({
      message: e,
      id: 'REMOVE_ALL_VOTERS',
      statusCode: 500
    });
  }
};

const removeVoterPoints = async (accountName, ExclusiveStartKey) => {
  try {
    const voterPoints = await getGamificationDataByAccountName(accountName, 'voter-points', ExclusiveStartKey);
    voterPoints.Items.length && await removeBulk(voterPoints.Items, 'voter-points', ['voterId']);
    if (voterPoints.LastEvaluatedKey) {
      return removeVoterPoints(accountName, voterPoints.LastEvaluatedKey);
    }
  } catch (e) {
    throw new BallotError({
      message: e,
      id: 'REMOVE_ALL_VOTERS',
      statusCode: 500
    });
  }
};

export const resetData = (accountName, resetOnlyVotes = false ) => {
  try {
    if(resetOnlyVotes) {
      return Promise.all([
        removeVoteLogs(accountName),
        removeVoterPoints(accountName)
      ]);
    } else {
      return Promise.all([
        removeAllVoters(accountName),
        removeVoteLogs(accountName),
        removeVoterPoints(accountName)
      ]);
    }
  } catch (e) {
    throw new BallotError({ message: e, id: 'RESET_GAMIFICATION_DATA', statusCode: 500 });
  }
};

export const updateGamificationState = async (userId, state) => {
  try {
    await controls.enable({
      gamify: state,
      userId: +userId
    });
    return;
  } catch (e) {
    throw new BallotError({ message: e, id: 'CHANGE_GAMIFICATION_STATE', statusCode: 500 });
  }
};
