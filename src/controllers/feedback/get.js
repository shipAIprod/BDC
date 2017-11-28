import connection from '../../modules/DDBConnection';

export function lastReceived(userId, callback) {
  const params = {
    TableName: "feedback",
    IndexName: "userId-receivedTimeStamp-index",
    ScanIndexForward: false,
    ProjectionExpression: "receivedTimeStamp",
    KeyConditionExpression: "userId = :userId",
    Limit: 1,
    ExpressionAttributeValues: {
      ":userId": userId,
    }
  };

  connection.query(params, function(err, data) {
    if (err) {
      return callback(err);
    }

    callback(null, (!data || !data.Items) ? [] :  data.Items);
  });
}

export function list(userId, callback, state, notState, refDateTime = 0, order) {
  const params = {
    TableName: "feedback",
    IndexName: "userId-receivedTimeStamp-index",
    ScanIndexForward: false,
    KeyConditionExpression: "userId = :userId and receivedTimeStamp",
    ExpressionAttributeValues: {
      ":userId": userId,
      ":dTime": +refDateTime,
    }
  };

  if (state) {
    params.FilterExpression = "#state = :st";
    params.ExpressionAttributeNames = {
      "#state": "state"
    };
    params.ExpressionAttributeValues[":st"] = state;
  }

  if (notState) {
    params.FilterExpression = "#state <> :st";
    params.ExpressionAttributeNames = {
      "#state": "state"
    };
    params.ExpressionAttributeValues[":st"] = notState;
  }

  if(order && order === 'oldest') {
    params.KeyConditionExpression += "< :dTime";
  } else {
    params.KeyConditionExpression += "> :dTime";
  }

  connection.query(params, function(err, data) {
    if (err) {
      return callback(err);
    }
    callback(null, !data || !data.Items ? [] : data.Items);
  });
}

