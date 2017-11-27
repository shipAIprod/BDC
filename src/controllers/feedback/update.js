import connection from '../../modules/DDBConnection';

export function state(userId, feedbackId, newState, callback) {
  const params = {
    TableName: "feedback",
    Key: {
      "feedbackId": feedbackId
    },
    UpdateExpression: "set #state = :state",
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

  connection.update(params, function(err, data) {
    if (err) {
      return callback(err);
    }
    console.log(data);
    callback(null, true);
  });
}
