const docClient = require('../helpers/DDBConnection');
const ddbMetric = require('../helpers/DDBMetric');

const responses = {};

function track(inputData) {
  if(['FB', 'TW'].indexOf(inputData.source) !== -1 ||
     !inputData.userInfo) return;
  const userId = +inputData.userInfo.userId;
  if(isNaN(userId)) return;
  if(!responses[userId]) {
    responses[userId] = 0;
  }
  responses[userId]++;
}

function saveResponses() {
  let users = 0;
  for (let userId in responses) {
    if (!responses.hasOwnProperty(userId)) return;
    users++;
    updateResponseCount(userId, responses[userId]);
    delete responses[userId];
  }
  /*ddbMetric.put({
    tableName: 'user-info',
    GSINames: ['user-phone-number', 'email']
  }, users);*/
}

function updateResponseCount(userId, count) {
  let params = {
    TableName: "user-info",
    Key: {
      userId: +userId
    },
    UpdateExpression: "set responseCount = responseCount + :val",
    ExpressionAttributeValues: {
      ":val": +count,
    },
    ReturnValues: "ALL_NEW"
  };

  docClient.update(params, (err, data) => {
    if(err) {
      console.log('Failed to update user response count', err);
    }
  });
}

module.exports = {
  onTick: saveResponses,
  injest: track
};