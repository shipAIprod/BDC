import connection from '../../modules/DDBConnection';

export function lastReceivedByPollId(pollId, callback) {
  const params = {
    TableName: "feedback",
    IndexName: "pollId-receivedTimeStamp-index",
    ScanIndexForward: false,
    ProjectionExpression: "receivedTimeStamp",
    KeyConditionExpression: "pollId = :pollId",
    Limit: 1,
    ExpressionAttributeValues: {
      ":pollId": pollId,
    }
  };

  connection.query(params, function(err, data) {
    if (err) {
      return callback(err);
    }

    callback(null, (!data || !data.Items) ? [] :  data.Items);
  });
}

export function lastReceivedByUserId(userId, callback) {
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

export function list(userId, callback, stateExpression = {}, refDateTime = 0, order) {
  refDateTime = isNaN(+refDateTime) ? 0 : +refDateTime;

  let indexName;
  let sortField;
  if (stateExpression.selected === 'starred') {
    indexName = 'userId-starredTimeStamp-index';
    sortField = 'starredTimeStamp';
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
    if (params.FilterExpression) {
      params.FilterExpression += " AND #pollId = :pollId";
    } else {
      params.FilterExpression = "#pollId = :pollId";
    }
    if (params.ExpressionAttributeNames) {
      params.ExpressionAttributeNames['#pollId'] = 'pollId';
    } else {
      params.ExpressionAttributeNames = {"#pollId": "pollId"};
    }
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

