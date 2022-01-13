const { isNaN } = require('lodash');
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
    await updateResponseCount(userId, responses[userId]);
    delete responses[userId];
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
