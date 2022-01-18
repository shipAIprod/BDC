const { isNaN } = require('lodash');
const Sentry = require('@sentry/node');

const docClient = require('../helpers/DDBConnection');

const responses = {};

const track = (inputData) => {
  if (!['FB', 'TW'].includes(inputData.source) || !inputData.userInfo) return;

  const userId = +inputData.userInfo.userId;
  if (isNaN(userId)) return;
  if (!responses[userId]) {
    responses[userId] = 0;
  }
  responses[userId]++;
};

const saveResponses = async () => {
  for (let userId in responses) {
    try {
      await updateResponseCount(userId, responses[userId]);
      delete responses[userId];
    } catch (err) {
      console.log('Response tick error:', err);
      Sentry.captureException(err);
    }
  }
};

const updateResponseCount = async (userId, count) => {
  return await docClient
    .update({
      TableName: 'user-info',
      Key: {
        userId: +userId,
      },
      UpdateExpression: 'set responseCount = responseCount + :val',
      ExpressionAttributeValues: {
        ':val': +count,
      },
      ReturnValues: 'ALL_NEW',
    })
    .promise();
};

module.exports = {
  onTick: saveResponses,
  injest: track,
};
