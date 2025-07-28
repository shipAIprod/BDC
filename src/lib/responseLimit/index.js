import Sequelize from 'sequelize';
import { getCountryCallingCode } from 'libphonenumber-js';
import { Op } from 'sequelize';

import connection from '../../modules/DDBConnection';
import database from '../database';
import BallotError from '../errors/BallotError';
import UserSettings from '../../models/user_settings';

export const updateLimit = async ({ plan, userId }, replace = false) => {
  try {
    const params = {
      TableName: 'user-info',
      Key: {
        userId
      },
      UpdateExpression: `set notification = :notificationObj, planLimit = ${
        !replace ? 'planLimit + ' : ''
      }:pL`,
      ExpressionAttributeValues: {
        ':pL': plan.responses,
        ':notificationObj': {}
      },
      ReturnValues: 'ALL_NEW'
    };

    if (plan.clearUsedResponses) {
      params.UpdateExpression += ', responseCount = :rC';
      params.ExpressionAttributeValues[':rC'] = 0;
    }

    return await connection.update(params).promise();
  } catch (e) {
    throw new BallotError({
      message: e,
      id: 'UPDATE_LIMIT',
      statusCode: 500
    });
  }
};

export const getPlanInfo = async (userId) => {
  try {
    const {
      Item: {
        responseCount,
        planLimit
      }
    } = await connection
      .get({
        TableName: 'user-info',
        Key: {
          userId: +userId
        }
      })
      .promise();
    return {
      responseCount,
      planLimit
    };
  } catch (e) {
    throw new BallotError({
      message: e,
      id: 'GET_PLAN_INFO',
      statusCode: 500
    });
  }
};

export const updatePhoneNumber = async (userId, phoneNumber, countryCode) => {
  try {
    countryCode = !countryCode ? '1' : getCountryCallingCode(countryCode);
    phoneNumber = !phoneNumber ? 0 : +`${countryCode}${phoneNumber}`;
    const params = {
      TableName: 'user-info',
      Key: {
        userId
      },
      UpdateExpression: 'set phoneNumber = :phone',
      ExpressionAttributeValues: {
        ':phone': phoneNumber
      },
      ReturnValues: 'ALL_NEW'
    };

    const data = await connection.update(params).promise();
    console.log('UpdateItem succeeded:', JSON.stringify(data, null, 2));
  } catch (err) {
    console.error(
      'Unable to updatePhoneNumber. Error JSON:',
      JSON.stringify(err, null, 2)
    );
  }
};

export const insertResponseLimitsForExistingUsers = async () => {
  try {
    const { Count } = await connection.scan({ TableName: 'user-info' }).promise();

    if (!Count) {
      const users = await database.query(
        `SELECT u.userId, u.email, 0 as responseCount, pl.value, u.phoneNumber, u.countryCode FROM auth_user as u
          INNER JOIN plan_limits as pl ON u.planId=pl.id`,
        { type: Sequelize.QueryTypes.SELECT }
      );

      for (const user of users) {
        const countryCode = !user.countryCode ? '1' : getCountryCallingCode(user.countryCode);
        const phoneNumber = !user.phoneNumber ? 0 : +`${countryCode}${user.phoneNumber}`;

        const params = {
          TableName: 'user-info',
          Item: {
            userId: user.userId,
            responseCount: 0,
            planLimit: user.value,
            phoneNumber: phoneNumber,
            email: user.email,
            notification: {}
          }
        };

        await connection.put(params).promise();
      }
    }
  } catch (err) {
    throw new BallotError({
      message: err,
      id: 'INSERT_RESPONSE_LIMITS_FOR_EXISTING_USERS'
    });
  }
};

export const migrateUserPlanData = async (startKey = null) => {
  try {
    // Scan parameters with batch size limit
    const params = {
      TableName: 'user-info',
      Limit: 5000
    };

    // Add start key if provided
    if (startKey) {
      try {
        params.ExclusiveStartKey = typeof startKey === 'string' ?
          JSON.parse(startKey) : startKey;
      } catch (e) {
        console.error('Error parsing startKey:', e);
        throw new BallotError({
          message: 'Invalid lastKey format',
          id: 'INVALID_LAST_KEY',
          statusCode: 400
        });
      }
    }

    // Get batch of users
    const result = await connection.scan(params).promise();
    const dynamoUsers = result.Items || [];

    if (!dynamoUsers.length) {
      return {
        message: 'No more users to process',
        lastEvaluatedKey: null,
        done: true
      };
    }

    console.log(`Processing batch of ${dynamoUsers.length} users`);
    const userIds = dynamoUsers.map((u) => u.userId);

    // Get MySQL data for current batch
    const mysqlData = await database.query(
      `SELECT u.userId, u.email, pl.name as plan_length_name, us.activatingDate as activating_date
       FROM auth_user as u
       INNER JOIN plans p ON u.planId = p.id
       INNER JOIN plan_lengths pl ON p.lengthId = pl.id
       LEFT JOIN user_settings us ON u.userId = us.userId
       WHERE u.userId IN (:userIds)`,
      {
        replacements: { userIds },
        type: Sequelize.QueryTypes.SELECT
      }
    );

    // Process current batch
    const batchSize = 25;
    for (let i = 0; i < dynamoUsers.length; i += batchSize) {
      const batch = dynamoUsers.slice(i, i + batchSize);
      const updates = batch.map((user) => {
        const mysqlUser = mysqlData.find((m) => m.userId === user.userId);
        if (!mysqlUser) {
          console.log('No MySQL user found for user:', user.userId);
          return null;
        }

        // Format the date or use current date as fallback
        const activatingDate = mysqlUser.activating_date
          ? new Date(mysqlUser.activating_date).toISOString()
          : new Date().toISOString();

        console.log('Updating user:', {
          userId: user.userId,
          planLengthName: mysqlUser.plan_length_name,
          activatingDate,
          rawActivatingDate: mysqlUser.activating_date
        });

        const params = {
          TableName: 'user-info',
          Key: { userId: user.userId },
          UpdateExpression: 'set planLengthName = :pln, planActivatingDate = :ad',
          ExpressionAttributeValues: {
            ':pln': mysqlUser.plan_length_name || 'monthly',
            ':ad': activatingDate
          },
          ReturnValues: 'NONE'
        };

        return connection.update(params).promise();
      }).filter(Boolean);

      await Promise.all(updates);
      console.log(`Processed sub-batch ${Math.floor(i/batchSize) + 1}`);
    }

    return {
      message: 'Batch processed successfully',
      lastEvaluatedKey: result.LastEvaluatedKey || null,
      done: !result.LastEvaluatedKey
    };

  } catch (err) {
    console.error('Migration batch failed:', err);
    throw new BallotError({
      message: err,
      id: 'MIGRATE_USER_PLAN_DATA',
      statusCode: 500
    });
  }
};

const getBillingPeriod = (activatingDate) => {
  const planStartDate = new Date(activatingDate);
  let today = new Date();
  today.setMonth(today.getMonth() + 1);
  const monthsDiff = (today.getFullYear() - planStartDate.getFullYear()) * 12
    + (today.getMonth() - planStartDate.getMonth());

  const currentPeriodStart = new Date(Date.UTC(
    planStartDate.getUTCFullYear(),
    planStartDate.getUTCMonth() + monthsDiff,
    planStartDate.getUTCDate(),
    0, 0, 0, 0
  ));

  if (today.getUTCDate() < planStartDate.getUTCDate()) {
    currentPeriodStart.setUTCMonth(currentPeriodStart.getUTCMonth() - 1);
  }

  const currentPeriodEnd = new Date(Date.UTC(
    currentPeriodStart.getUTCFullYear(),
    currentPeriodStart.getUTCMonth() + 1,
    currentPeriodStart.getUTCDate(),
    23, 59, 59, 999
  ));

  // Format month prefix for filtering
  const formatMonthPrefix = (date) => {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return `${months[date.getUTCMonth()]} ${date.getUTCFullYear()}`;
  };

  const startMonthYear = formatMonthPrefix(currentPeriodStart);
  const endMonthYear = formatMonthPrefix(currentPeriodEnd);

  return [startMonthYear, endMonthYear, currentPeriodStart, currentPeriodEnd];
};

/**
 * Gets the number of responses received in the current billing period.
 * If plan started on Jan 10th:
 * - On March 5th: counts Feb 10th to March 10th
 * - On March 15th: counts March 10th to April 10th
 *
 * @param {number} userId - The ID of the poll creator
 * @returns {Promise<number>} The number of responses in current period
 */
export const getMonthlyResponseCount = async (userId) => {
  try {
    // 1. Get user polls
    const { Items: userPolls } = await connection.query({
      TableName: 'web-poll',
      IndexName: 'userId-stopTimeStamp-index',
      KeyConditionExpression: 'userId = :userId',
      ExpressionAttributeValues: {
        ':userId': +userId
      }
    }).promise();

    if (!userPolls || userPolls.length === 0) {
      console.log('No polls found for user');
      return 0;
    }

    const userSettings = await UserSettings.findOne({ where: { userId } });
    if (!userSettings) {
      console.log('No user settings found for user');
      return 0;
    }

    // Calculate billing period
    const [startMonthYear, endMonthYear, currentPeriodStart, currentPeriodEnd] = getBillingPeriod(userSettings.activatingDate);

    // Process polls in batches
    const batchSize = 25;
    let totalCount = 0;

    for (let i = 0; i < userPolls.length; i += batchSize) {
      const batchPolls = userPolls.slice(i, i + batchSize);
      const batchPromises = batchPolls.map((poll) => {
        return connection.query({
          TableName: 'poll-voters',
          IndexName: 'pollId-index',
          KeyConditionExpression: 'pollId = :pollId',
          FilterExpression: 'contains(#dt, :startMonthYear) OR contains(#dt, :endMonthYear)',
          ExpressionAttributeNames: {
            '#dt': 'dateTime'
          },
          ExpressionAttributeValues: {
            ':pollId': poll.pollId,
            ':startMonthYear': startMonthYear,
            ':endMonthYear': endMonthYear
          }
        }).promise()
        .then((result) => {
          // Filter results in memory for exact date range
          const filteredItems = result.Items ? result.Items.filter((item) => {
            const voteDate = new Date(item.dateTime);
            return voteDate >= currentPeriodStart && voteDate <= currentPeriodEnd;
          }) : [];

          return filteredItems.length;
        });
      });

      const batchCounts = await Promise.all(batchPromises);
      totalCount += batchCounts.reduce((sum, count) => sum + count, 0);
    }

    return totalCount;
  } catch (e) {
    console.error('Error getting monthly count:', e);
    throw e;
  }
};