import Sequelize from 'sequelize';
import { getCountryCallingCode } from 'libphonenumber-js';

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

    // Calculate current billing period
    const planStartDate = new Date(userSettings.activatingDate);
    const today = new Date();
    // TODO: remove after staging test
    today.setMonth(today.getMonth() + 1);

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

    console.log('Billing period:', {
      planStartDate: planStartDate.toISOString(),
      today: today.toISOString(),
      monthsIntoPlan: monthsDiff,
      periodStart: currentPeriodStart.toISOString(),
      periodEnd: currentPeriodEnd.toISOString()
    });

    // 2. Count votes for all user's polls in current period
    let totalCount = 0;
    for (const poll of userPolls) {
      const sources = ['WEB', 'SMS', 'TW'];
      for (const source of sources) {
        const { Items } = await connection.query({
          TableName: 'poll-voters',
          IndexName: 'pollId-index',
          KeyConditionExpression: 'pollId = :pollId AND #source = :source',
          ExpressionAttributeNames: {
            '#source': 'source'
          },
          ExpressionAttributeValues: {
            ':pollId': poll.pollId,
            ':source': source
          }
        }).promise();

        // TODO: Filter in memory by now. Need to filter in ddb but not working
        const filteredItems = Items.filter((item) => {
          const voteDate = new Date(item.dateTime);
          return voteDate >= currentPeriodStart && voteDate <= currentPeriodEnd;
        });
        console.log(`Found ${filteredItems.length} ${source} votes for poll ${poll.pollId}`);
        totalCount += filteredItems.length;
      }
    }

    console.log('Total votes this period:', totalCount);
    return totalCount;
  } catch (e) {
    console.error('Error getting monthly count:', e);
    throw e;
  }
};