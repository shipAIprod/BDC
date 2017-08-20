import connection from '../../modules/DDBConnection';
import User from '../../models/user';

export function getCount(req, res) {
  const params = {
    TableName: "feedback",
    IndexName: "userId-receivedTimeStamp-index",
    Select: "COUNT",
    KeyConditionExpression: "userId = :userId",
    ExpressionAttributeValues: {
      ":userId": +req.user.id,
    }
  };

  connection.query(params, function(err, data) {
    if (err) {
      return res.status(500).json(err);
    }
    if(!data || !data.Count) {
      return res.json(0);
    }
    res.json(data.Count);
  });
}

export function getLastReceived(req, res) {
  const params = {
    TableName: "feedback",
    IndexName: "userId-receivedTimeStamp-index",
    ScanIndexForward: false,
    ProjectionExpression: "receivedTimeStamp",
    KeyConditionExpression: "userId = :userId",
    Limit: 1,
    ExpressionAttributeValues: {
      ":userId": +req.user.id,
    }
  };

  connection.query(params, function(err, data) {
    if (err) {
      return res.status(500).json(err);
    }
    if(!data || !data.Items) {
      return res.json([]);
    }
    data = data.Items;
    res.json(data);
  });
}

export function getList(req, res) {
  if(!req.query.refDateTime) {
    req.query.refDateTime = 0;
  }

  const params = {
    TableName: "feedback",
    IndexName: "userId-receivedTimeStamp-index",
    ScanIndexForward: false,
    KeyConditionExpression: "userId = :userId and receivedTimeStamp",
    FilterExpression: "#state = :st", // starred, archived, or neither
    ExpressionAttributeNames: {
      "#state": "state"
    },
    ExpressionAttributeValues: {
      ":userId": +req.user.id,
      ":dTime": +req.query.refDateTime,
      ":st": req.path.substring(req.path.lastIndexOf('/') + 1)
    }
  };

  if(req.query.order && req.query.order === 'oldest') {
    params.KeyConditionExpression += "< :dTime";
  } else {
    params.KeyConditionExpression += "> :dTime";
  }

  connection.query(params, function(err, data) {
    if (err) {
      return res.status(500).json(err);
    }
    if(!data || !data.Items) {
      return res.json([]);
    }
    data = data.Items;
    res.json(data);
  });
}

export function insertUserIds(req, res) {
  res.status(200).end();
}

