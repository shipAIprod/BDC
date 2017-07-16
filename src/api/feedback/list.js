import connection from '../../modules/DDBConnection';
import User from '../../models/user';
import AWS from 'aws-sdk';

const docClient = new AWS.DynamoDB.DocumentClient({region: process.env.SERVERLESS_REGION});

// TODO: This is unchanging and should be tied to the session
let getPhoneNumber = (id, cb) => {
  User.findOne({
    attributes: ['phoneNumber'],
    where: {id: id},
  }).then(data => {
    if (data.phoneNumber) {
      cb(false, data.phoneNumber);
    } else {
      cb(true, null);
    }
  }).catch(err => {
    cb(true, null);
  });
};

export function getCount(req, res) {
  getPhoneNumber(req.user.id, (err, accountPhoneNumber) => {
    if (err) {
      return res.status(400).json('No phone number found for account.');
    }

    const params = {
      TableName: "feedback",
      IndexName: "accountId-receivedTimeStamp-index",
      Select: "COUNT",
      KeyConditionExpression: "accountId = :accountId",
      ExpressionAttributeValues: {
        ":accountId": +accountPhoneNumber,
      }
    };

    docClient.query(params, function(err, data) {
      if (err) {
        return res.status(400).json(err);
      }
      if(!data || !data.Count) {
        return res.json(0);
      }
      res.json(data.Count);
    });
  });
}

export function getLastReceived(req, res) {
  getPhoneNumber(req.user.id, (err, accountPhoneNumber) => {
    if (err) {
      return res.status(400).json('No phone number found for account.');
    }

    const params = {
      TableName: "feedback",
      IndexName: "accountId-receivedTimeStamp-index",
      ScanIndexForward: false,
      ProjectionExpression: "receivedTimeStamp",
      KeyConditionExpression: "accountId = :accountId",
      Limit: 1,
      ExpressionAttributeValues: {
        ":accountId": +accountPhoneNumber,
      }
    };

    docClient.query(params, function(err, data) {
      if (err) {
        return res.status(400).json(err);
      }
      if(!data || !data.Items) {
        return res.json([]);
      }
      data = data.Items;
      res.json(data);
    });
  });
}

export function getList(req, res) {
  getPhoneNumber(req.user.id, (err, accountPhoneNumber) => {
    if (err) {
      return res.status(400).json('No phone number found for account.');
    }
    if(!req.query.refDateTime) {
      req.query.refDateTime = 0;
    }

    const params = {
      TableName: "feedback",
      IndexName: "accountId-receivedTimeStamp-index",
      ScanIndexForward: false,
      KeyConditionExpression: "accountId = :accountId and receivedTimeStamp",
      FilterExpression: "#state = :st", // starred, archived, or neither
      ExpressionAttributeNames: {
        "#state": "state"
      },
      ExpressionAttributeValues: {
        ":accountId": +accountPhoneNumber,
        ":dTime": +req.query.refDateTime,
        ":st": req.path.substring(req.path.lastIndexOf('/') + 1)
      }
    };

    if(req.query.order && req.query.order === 'oldest') {
      params.KeyConditionExpression += "< :dTime";
    } else {
      params.KeyConditionExpression += "> :dTime";
    }

    docClient.query(params, function(err, data) {
      if (err) {
        return res.status(400).json(err);
      }
      if(!data || !data.Items) {
        return res.json([]);
      }
      data = data.Items;
      res.json(data);
    });
  });
}
