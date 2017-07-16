import connection from '../../modules/DDBConnection';
import AWS from 'aws-sdk';

const docClient = new AWS.DynamoDB.DocumentClient({ region: process.env.SERVERLESS_REGION });

export function stateChange(req, res) {
  if (!req.body.id || !req.body.id.length ||
      !req.body.state || !req.body.state.length) {
    return res.status(400).json('Invalid data');
  }
  const params = {
    TableName: "feedback",
    Key: {
      "feedbackId": req.body.id
    },
    UpdateExpression: "set #state = :state",
    ExpressionAttributeNames: {
      "#state": "state"
    },
    ExpressionAttributeValues: {
      ":state": req.body.state,
    },
    ReturnValues: "UPDATED_NEW"
  };

  docClient.update(params, function(err, data) {
    if (err) {
      return res.status(400).json(err);
    }
    res.json(true);
  });
}

export function remove(req, res) {
  if (!req.params.id || !req.params.id.length) {
    return res.status(400).json('Invalid id');
  }
  const params = {
    TableName: "feedback",
    Key: {
      "feedbackId": req.params.id
    }
  };

  docClient.delete(params, function(err, data) {
    if (err) {
      return res.status(400).json(err);
    }
    res.json(true);
  });
}
