const docClient = require('../helpers/DDBConnection');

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
  for (let userId in responses) {
    if (!responses.hasOwnProperty(userId)) return;
    updateResponseCount(userId, responses[userId]);
    delete responses[userId];
  }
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
    ReturnValues: "UPDATED_NEW"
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