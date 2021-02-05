import ddb from '../../modules/DDBConnection';
import BallotError from '../errors/BallotError';

const batchItemLimit = 25;

const getGamificationDataByAccountName = async (accountName, tableName, ExclusiveStartKey) => {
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
    return await ddb.query(params).promise();
  } catch (e) {
    throw new BallotError({ message: e, id: `GET_DATA_FROM_${tableName}`, statusCode: 500 });
  }
};

const removeBulk = async (data, table, [key1, key2]) => {
  try {
    const items = [];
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
    recordsToRemove.map((item) =>
      items.push({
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
    setTimeout(async () => (await removeBulk(data, table, [key1, key2])), 500);
  } catch (e) {
    throw new BallotError({ message: e, id: 'REMOVE_FROM_${table}', statusCode: 500 });
  }
};

const removeAllVoters = async (accountName, ExclusiveStartKey) => {
  try {
    const table = `serverless-authentication-users-${process.env.SLS_ENV}`;
    const voters = await getGamificationDataByAccountName(accountName, table, ExclusiveStartKey);
    voters.Items.length && await removeBulk(voters.Items, table, ['userId']);
    voters.LastEvaluatedKey && (await removeAllVoters(accountName, voters.LastEvaluatedKey));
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
    logs.Items.length && await removeBulk(logs.Items, 'vote-logs', ['voterId', 'pollId']);
    logs.LastEvaluatedKey && (await removeVoteLogs(accountName, logs.LastEvaluatedKey));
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
    voterPoints.Items.length && await removeBulk(voterPoints.Items, 'voter-points', ['voterId', 'accountName']);
    voterPoints.LastEvaluatedKey && (await removeVoterPoints(accountName, voterPoints.LastEvaluatedKey));
  } catch (e) {
    throw new BallotError({
      message: e,
      id: 'REMOVE_ALL_VOTERS',
      statusCode: 500
    });
  }
};

exports.resetData = async (accountName) => {
  try {
    await removeAllVoters(accountName);
    await removeVoteLogs(accountName);
    await removeVoterPoints(accountName);
  } catch (e) {
    throw new BallotError({ message: e, id: 'RESET_GAMIFICATION_DATA', statusCode: 400 });
  }
};
