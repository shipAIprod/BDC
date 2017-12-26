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

export function list(userId, callback, stateExpression = {}, refDateTime = 0, order, sortField) {
  refDateTime = isNaN(+refDateTime) ? 0 : +refDateTime;

  let indexName;
  if (sortField === 'starredTimeStamp') {
    indexName = 'userId-starredTimeStamp-index';
  } else {
    indexName = 'userId-receivedTimeStamp-index';
    sortField = 'receivedTimeStamp';
  }
  const params = {
    TableName: "feedback",
    IndexName: indexName,
    ScanIndexForward: false,
    KeyConditionExpression: `userId = :userId and ${sortField}`,
    ExpressionAttributeValues: {
      ":userId": userId,
      ":dTime": refDateTime,
    }
  };

  if (stateExpression.selected) {
    params.FilterExpression = "#state = :st";
    params.ExpressionAttributeNames = {
      "#state": "state"
    };
    params.ExpressionAttributeValues[":st"] = stateExpression.selected;
  }

  if (stateExpression.excluded) {
    params.FilterExpression = "#state <> :st";
    params.ExpressionAttributeNames = {
      "#state": "state"
    };
    params.ExpressionAttributeValues[":st"] = stateExpression.excluded;
  }

  if (stateExpression.pollId) {
    params.FilterExpression = "#pollId <> :pollId";
    params.ExpressionAttributeNames = {
      "#pollId": "pollId"
    };
    params.ExpressionAttributeValues[":pollId"] = stateExpression.pollId;
  }

  if (order && order === 'oldest') {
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

