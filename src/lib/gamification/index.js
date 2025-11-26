import { Op } from 'sequelize';
import BallotError from '../errors/BallotError';
import { wait } from '../../lib/utils';
import AuthenticationUser from '../../models/authentication_user';
import VoteLog from '../../models/vote_log';
import VoterPoint from '../../models/voter_point';

const batchItemLimit = 25;

const getGamificationDataByAccountName = async (
  accountName,
  tableName,
  ExclusiveStartKey
) => {
  try {
    let Model;
    switch (tableName) {
      case 'authentication-users':
        Model = AuthenticationUser;
        break;
      case 'vote-logs':
        Model = VoteLog;
        break;
      case 'voter-points':
        Model = VoterPoint;
        break;
      default:
        throw new BallotError({
          message: 'Invalid table name',
          id: 'INVALID_TABLE_NAME',
          statusCode: 400,
        });
    }

    const options = {
      where: { accountName },
      limit: batchItemLimit,
      raw: true,
    };

    if (ExclusiveStartKey) {
      options.offset = ExclusiveStartKey.offset || 0;
    }

    const result = await Model.findAndCountAll(options);

    return {
      Items: result.rows,
      Count: result.count,
      LastEvaluatedKey:
        result.rows.length === batchItemLimit
          ? { offset: (options.offset || 0) + result.rows.length }
          : null,
    };
  } catch (e) {
    throw new BallotError({
      message: e,
      id: `GET_DATA_FROM_${tableName}`,
      statusCode: 500,
    });
  }
};

const removeBulk = async (data, table, [key1, key2]) => {
  try {
    if (!data || !Array.isArray(data) || data.length === 0) {
      return;
    }

    let Model;
    switch (table) {
      case 'authentication-users':
        Model = AuthenticationUser;
        break;
      case 'vote-logs':
        Model = VoteLog;
        break;
      case 'voter-points':
        Model = VoterPoint;
        break;
      default:
        throw new BallotError({
          message: 'Invalid table name',
          id: 'INVALID_TABLE_NAME',
          statusCode: 400,
        });
    }

    // Process in batches to avoid memory issues and prevent infinite loops
    while (data.length > 0) {
      const recordsToRemove = data.splice(0, batchItemLimit);

      const whereClause = recordsToRemove
        .map((item) => {
          if (!item || !item[key1]) {
            return null; // Skip invalid items
          }
          const condition = { [key1]: item[key1] };
          if (key2 && item[key2]) {
            condition[key2] = item[key2];
          }
          return condition;
        })
        .filter(Boolean); // Remove null conditions

      if (whereClause.length === 0) {
        continue; // Skip if no valid conditions
      }

      const result = await Model.destroy({
        where: {
          [Op.or]: whereClause,
        },
      });

      // If no records were deleted, we might have a problem
      if (result === 0) {
        console.warn(
          `No records were deleted for table ${table} with conditions:`,
          whereClause
        );
      }

      await wait();
    }
  } catch (e) {
    throw new BallotError({
      message: e,
      id: 'REMOVE_FROM_${table}',
      statusCode: 500,
    });
  }
};

const removeAllVoters = async (accountName, ExclusiveStartKey) => {
  try {
    const table = 'authentication-users';
    const voters = await getGamificationDataByAccountName(
      accountName,
      table,
      ExclusiveStartKey
    );
    if (voters.Items.length) {
      await removeBulk(voters.Items, table, ['userId']);
    }
    if (voters.LastEvaluatedKey) {
      return removeAllVoters(accountName, voters.LastEvaluatedKey);
    }
  } catch (e) {
    throw new BallotError({
      message: e,
      id: 'REMOVE_ALL_VOTERS',
      statusCode: 500,
    });
  }
};

const removeVoteLogs = async (accountName, ExclusiveStartKey) => {
  try {
    const logs = await getGamificationDataByAccountName(
      accountName,
      'vote-logs',
      ExclusiveStartKey
    );
    if (logs.Items.length) {
      await removeBulk(logs.Items, 'vote-logs', ['voterId', 'voteId']);
    }
    if (logs.LastEvaluatedKey) {
      return removeVoteLogs(accountName, logs.LastEvaluatedKey);
    }
  } catch (e) {
    throw new BallotError({
      message: e,
      id: 'REMOVE_ALL_VOTERS',
      statusCode: 500,
    });
  }
};

const removeVoterPoints = async (accountName, ExclusiveStartKey) => {
  try {
    const voterPoints = await getGamificationDataByAccountName(
      accountName,
      'voter-points',
      ExclusiveStartKey
    );
    if (voterPoints.Items.length) {
      await removeBulk(voterPoints.Items, 'voter-points', ['voterId']);
    }
    if (voterPoints.LastEvaluatedKey) {
      return removeVoterPoints(accountName, voterPoints.LastEvaluatedKey);
    }
  } catch (e) {
    throw new BallotError({
      message: e,
      id: 'REMOVE_ALL_VOTERS',
      statusCode: 500,
    });
  }
};

export const resetData = (accountName, resetOnlyVotes = false) => {
  try {
    if (resetOnlyVotes) {
      return Promise.all([
        removeVoteLogs(accountName),
        removeVoterPoints(accountName),
      ]);
    } else {
      return Promise.all([
        removeAllVoters(accountName),
        removeVoteLogs(accountName),
        removeVoterPoints(accountName),
      ]);
    }
  } catch (e) {
    throw new BallotError({
      message: e,
      id: 'RESET_GAMIFICATION_DATA',
      statusCode: 500,
    });
  }
};
