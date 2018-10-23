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

// TODO: This function needs to be updates to handle LastEvaluatedKey
export function list({pollId, userId}, callback, properties = {}, refDateTime = 0, order) {
  if(!pollId && !userId) {
    return callback(true);
  }

  refDateTime = isNaN(+refDateTime) ? 0 : +refDateTime;
  let key;
  let sortField;
  const limit = 100;

  if(userId) {
    key = 'userId';
  } else {
    key = 'pollId';
  }

  if (properties.selected === 'starred') {
    sortField = 'starredTimeStamp';
  } else {
    sortField = 'receivedTimeStamp';
  }

  const params = {
    TableName: "feedback",
    IndexName: `${key}-${sortField}-index`,
    ScanIndexForward: false,
    KeyConditionExpression: `${key} = :${key} and ${sortField}`,
    ExpressionAttributeValues: {
      [`:${key}`]: userId || pollId,
      ":dTime": refDateTime,
      ":cacheBreakParam": (new Date).getTime().toString(16),
    }
  };

  if (properties.selected) {
    params.FilterExpression = "#state = :st";
    params.ExpressionAttributeNames = {
      "#state": "state"
    };
    params.ExpressionAttributeValues[":st"] = properties.selected;
  }

  if (properties.excluded) {
    params.FilterExpression = "#state <> :st";
    params.ExpressionAttributeNames = {
      "#state": "state"
    };
    params.ExpressionAttributeValues[":st"] = properties.excluded;
  }

  if (properties.pollId) {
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
    params.ExpressionAttributeValues[":pollId"] = properties.pollId;
  }

  if (order && order === 'oldest') {
    params.KeyConditionExpression += " < :dTime";
  } else {
    params.KeyConditionExpression += " > :dTime";
  }

  const cacheBreakExpression = 'author <> :cacheBreakParam';
  if(params.FilterExpression.length) {
    params.FilterExpression += ' AND ';
  }
  params.FilterExpression += cacheBreakExpression;

  connection.query(params, function(err, data) {
    if (err) {
      return callback(err);
    }
    callback(null, (!data || !data.Items) ? [] : data.Items.slice(0, limit));
  });
}
