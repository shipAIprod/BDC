import connection from '../../modules/DDBConnection';

export function state(userId, feedbackId, newState, callback) {
  const additionalUpdateExpression = newState === 'starred' ? ', #starredTimeStamp = :starredTimeStamp' : '';
  const params = {
    TableName: "feedback",
    Key: {
      "feedbackId": feedbackId
    },
    UpdateExpression: `set #state = :state ${additionalUpdateExpression}`,
    ConditionExpression: "userId = :userId",
    ExpressionAttributeNames: {
      "#state": "state"
    },
    ExpressionAttributeValues: {
      ":state": newState,
      ":userId": +userId
    },
    ReturnValues: "UPDATED_NEW"
  };

  if (newState === 'starred') {
    params.ExpressionAttributeNames["#starredTimeStamp"] = 'starredTimeStamp';
    params.ExpressionAttributeValues[":starredTimeStamp"] = +(new Date());
  }

  connection.update(params, function(err, data) {
    if (err) {
      return callback(err);
    }
    console.log(data);
    callback(null, true);
  });
}
