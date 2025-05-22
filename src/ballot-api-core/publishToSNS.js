const aws = require('aws-sdk');
const sns = new aws.SNS();
const docClient = require('./lib/ddb');

let lambdaCallback;
let numPublishes;

function publishToSNS(data, poll, cb) {
  console.log('init SNS push ', data, poll);
  if (!data.type) {
    return cb(null);
  }
  lambdaCallback = cb;
  numPublishes = data.type.length;

  console.log('publishToSNS', 1);
  data.type.forEach(function(responseType) {
    let message = JSON.parse(JSON.stringify(data));
    message.type = responseType;
    console.log('publishToSNS', 1);
    if (poll) {
      message.pollInfo = poll;
    }
    if (['Vote', 'Feedback'].indexOf(responseType) === -1) {
      return pushToSNS(message, responseType);
    }
    console.log('publishToSNS', 3);
    getUserInfo(message, function(userInfo) {
      console.log('getUserInfo response', userInfo);
      if (!userInfo) return cb(null);
      message.userInfo = userInfo;
      console.log('message.userInfo', message.userInfo);
      message.userId = message.userInfo.userId;
      message.planActivatingDate = message.userInfo.planActivatingDate;
      message.planLengthName = message.userInfo.planLengthName;

      checkResponseCount(message, (err) => {
        console.log('checkResponseCount', err);
        if (err) {
          return cb({
            'message': 'Response Limit reached. Not publishing to SNS',
            'type': 'responseLimit'
          });
        }
        pushToSNS(message, responseType);
      });
    });
  });
}

function pushToSNS(message, responseType) {
  console.log('pushToSNS', message);

  sns.publish({
    Message: JSON.stringify(message),
    TopicArn: `arn:aws:sns:${process.env.AWS_REGION_ID}:${process.env.AWS_ACCOUNT_ID}:${responseType}`,
  }, (error, data) => {
    if (error) {
      console.error(error);
      return lambdaCallback({
        message: 'Failed to publish @ publishToSNS'
      });
    }
    console.log('SNS push sent', message);
    donePublishing();
  });
}

function donePublishing() {
  if (--numPublishes === 0) {
    lambdaCallback(null);
  }
}

const getMonthlyLimit = (planLimit) => {
  // Check if this plan includes the bonus by checking remainder
  const freeTrialResponses = 150;
  const hasBonus = (planLimit - freeTrialResponses) % 12 === 0;
  if (!hasBonus) {
    // No bonus - just divide by 12
    return Math.ceil(planLimit / 12);
  }

  // Has bonus - subtract bonus, divide by 12, add bonus back
  const baseYearlyResponses = planLimit - freeTrialResponses;
  return Math.ceil(baseYearlyResponses / 12) + freeTrialResponses;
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
const getMonthlyResponseCount = async (userId, planActivatingDate) => {
  try {
    // TODO: verify if this is the only table we have to fetch polls from
    // 1. First get all polls created by this user
    const { Items: userPolls } = await docClient.query({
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

    console.log('planActivatingDate:', planActivatingDate);


    // Calculate current billing period
    const planStartDate = new Date(planActivatingDate);
    const today = new Date();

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
      docClient.query({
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

    console.log('allItems', allItems);

    // 2. Count votes for all user's polls in current period
    // TODO: Filter in memory by now. Need to filter in ddb but not working
    const filteredItems = allItems.filter((item) => {
      const voteDate = new Date(item.dateTime);
      return voteDate >= currentPeriodStart && voteDate <= currentPeriodEnd;
    });

    console.log('filteredItems', filteredItems);

    let totalCount = 0;
    totalCount += filteredItems.length;

    return totalCount;
  } catch (e) {
    console.error('Error getting monthly count:', e);
    throw e;
  }
};

async function checkResponseCount({ userInfo }, callback) {
  console.log('Checking response count for user:', userInfo.userId);
  const monthlyLimit = userInfo.planLengthName === 'year' ? getMonthlyLimit(userInfo.planLimit) : userInfo.planLimit;
  const monthlyResponseCount = await getMonthlyResponseCount(userInfo.userId, userInfo.planActivatingDate);
  console.log('monthlyLimit', monthlyLimit);
  console.log('monthlyResponseCount', monthlyResponseCount);
  var atLimit = false;
  if (monthlyResponseCount >= monthlyLimit) {
    atLimit = true;
  }
  console.log('atLimit', atLimit);
  callback(atLimit);
  checkResponsePercent({
    ...userInfo,
    responseCount: monthlyResponseCount,
    planLimit: monthlyLimit
  });
}

function checkResponsePercent({ responseCount, planLimit, email, userId, notification }) {
  let data = {
    emailTo: email,
    type: ['sendEmail'],
    userId: userId
  };

  if (notification) {
    if (responseCount + 1 >= planLimit) {
      if (!notification['100percent']) {
        data.emailType = '100percent';
      }
    } else if (responseCount + 1 >= Math.ceil(planLimit * 0.75)) {
      if (!notification['75percent']) {
        data.emailType = '75percent';
      }
    }
  }

  if (!data.emailType) return;
  publishToSNS(data, null, function(err) {
    if (err) {
      console.log(err);
      return;
    }
    console.log('Email SNS is pushed');
  });
}

function getUserInfo(data, callback) {
  console.log('getUserInfo', data);
  if (data.userId) {
    getUserInfoByUserId(data.userId, callback);
  } else if (data.accountId) {
    getUserInfoByPhoneNumber(data.accountId, callback);
  } else {
    callback(null);
  }
}

function getUserInfoByUserId(userId, cb) {
  console.log('getUserInfoByUserId', userId);
  docClient.get({
    TableName: 'user-info',
    Key: {
      userId: +userId
    }
  }, (err, data) => {
    console.log('getUserInfoByUserId response', err, data);
    if (err || !data || !data.Item) {
      cb(null);
    } else {
      cb(data.Item);
    }
  });
}

const getUserInfoByPhoneNumber = (phoneNumber, cb) => {
  console.log('getUserInfoByPhoneNumber', phoneNumber, docClient);
  docClient.query({
    TableName: 'user-info',
    KeyConditionExpression: 'phoneNumber = :phoneNumber',
    IndexName: 'user-phone-number',
    ExpressionAttributeValues: {
      ':phoneNumber': +phoneNumber
    }
  }, function(err, data) {
    console.log('getUserInfoByPhoneNumber response', err, data);
    if (err || !data || !data.Items || !data.Items.length) {
      cb(null);
    } else {
      cb(data.Items[0]);
    }
  });
};

module.exports = Object.assign(publishToSNS, { checkResponseCount });
