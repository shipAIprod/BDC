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

export const migrateUserPlanData = async () => {
  try {
    // Initialize array to hold all users
    let dynamoUsers = [];
    let lastEvaluatedKey = null;

    // Scan with pagination
    do {
      const params = {
        TableName: 'user-info',
      };

      // Add ExclusiveStartKey if we have a lastEvaluatedKey
      if (lastEvaluatedKey) {
        console.log('lastEvaluatedKey', lastEvaluatedKey);
        params.ExclusiveStartKey = lastEvaluatedKey;
      }

      const result = await connection.scan(params).promise();
      dynamoUsers = dynamoUsers.concat(result.Items);
      lastEvaluatedKey = result.LastEvaluatedKey;

      console.log(`Fetched batch of ${result.Items.length} users. Total so far: ${dynamoUsers.length}`);
    } while (lastEvaluatedKey);

    if (!dynamoUsers || !dynamoUsers.length) {
      console.log('No users found in DynamoDB');
      return;
    }

    // Add more detailed logging
    console.log('Sample of userIds found:', dynamoUsers.slice(0, 5).map(u => u.userId));
    console.log('First dynamo user full data:', JSON.stringify(dynamoUsers[0], null, 2));
    console.log('Total users found:', dynamoUsers.length);

    // Debug userId types
    console.log('Type of first userId:', typeof dynamoUsers[0].userId);
    console.log('Sample of first 5 userIds with their types:',
      dynamoUsers.slice(0, 5).map(u => ({
        userId: u.userId,
        type: typeof u.userId,
        value: +u.userId
      }))
    );

    // Check if user 3149 exists in the full list
    const exists = dynamoUsers.some(u => +u.userId === 3149);
    console.log('Does user 3149 exist in full list?', exists);
    if (exists) {
      console.log('Full data for user 3149:', JSON.stringify(dynamoUsers.find(u => +u.userId === 3149), null, 2));
    }

    const filteredDynamoUsers = dynamoUsers.filter((u) =>
      +u.userId === 3149
    );
    const userIds = filteredDynamoUsers.map((u) => u.userId);

    // Get corresponding MySQL data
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

    console.log('First MySQL user data:', JSON.stringify(mysqlData[0], null, 2));

    // Update DynamoDB records in batches
    const batchSize = 25;
    for (let i = 0; i < dynamoUsers.length; i += batchSize) {
      const batch = dynamoUsers.slice(i, i + batchSize);
      const updates = batch.map((user) => {
        const mysqlUser = mysqlData.find((m) => m.userId === user.userId);
        if (!mysqlUser) return null;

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
      console.log(`Processed batch ${i/batchSize + 1}`);
    }

    console.log('Migration completed successfully');
  } catch (err) {
    console.error('Migration failed:', err);
    throw new BallotError({
      message: err,
      id: 'MIGRATE_USER_PLAN_DATA',
      statusCode: 500
    });
  }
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
    // TODO: verify if this is the only table we have to fetch polls from
    // 1. First get all polls created by this user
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

    const userSettings = await UserSettings.findOne({ where: { userId: userId } });
    if (!userSettings) {
      console.log('No user settings found for user');
      return 0;
    }

    console.log('userSettings.activatingDate', userSettings.activatingDate);

    // Calculate current billing period
    const planStartDate = new Date(userSettings.activatingDate);
    console.log('planStartDate', planStartDate);
    const today = new Date();
    console.log('today', today);

    // Calculate how many months have passed since plan start
    const monthsDiff = (today.getFullYear() - planStartDate.getFullYear()) * 12
      + (today.getMonth() - planStartDate.getMonth());

    // Set period dates using UTC to match database timestamps
    const currentPeriodStart = new Date(Date.UTC(
      planStartDate.getUTCFullYear(),
      planStartDate.getUTCMonth() + monthsDiff,
      planStartDate.getUTCDate(),
      0, 0, 0, 0
    ));

    // If we haven't reached the start day this month, use previous period
    if (today.getUTCDate() < planStartDate.getUTCDate()) {
      currentPeriodStart.setUTCMonth(currentPeriodStart.getUTCMonth() - 1);
    }

    const currentPeriodEnd = new Date(Date.UTC(
      currentPeriodStart.getUTCFullYear(),
      currentPeriodStart.getUTCMonth() + 1,
      currentPeriodStart.getUTCDate(),
      23, 59, 59, 999
    ));

    const pollIds = userPolls.map((p) => p.pollId);
    const queries = pollIds.map((pollId) =>
      connection.query({
        TableName: 'poll-voters',
        IndexName: 'pollId-index',
        KeyConditionExpression: 'pollId = :pollId',
        ExpressionAttributeValues: {
          ':pollId': pollId,
        },
      }).promise()
    );

    const results = await Promise.all(queries);
    const allItems = results.flatMap((result) => result.Items);

    // 2. Count votes for all user's polls in current period
    // TODO: Filter in memory by now. Need to filter in ddb but not working
    const filteredItems = allItems.filter((item) => {
      const voteDate = new Date(item.dateTime);
      return voteDate >= currentPeriodStart && voteDate <= currentPeriodEnd;
    });

    let totalCount = 0;
    totalCount += filteredItems.length;

    return totalCount;
  } catch (e) {
    console.error('Error getting monthly count:', e);
    throw e;
  }
};