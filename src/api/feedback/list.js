import connection from '../../modules/DDBConnection';
import User from '../../models/user';
import AWS from 'aws-sdk';

const docClient = new AWS.DynamoDB.DocumentClient({region: process.env.SERVERLESS_REGION});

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

let getList = (req, res) => {
  getPhoneNumber(req.user.id, (err, phoneNumber) => {
    if (err) {
      return res.status(400).json('No phone number found for account.');
    }
    const params = {
      TableName: "feedback",
      KeyConditionExpression: "phoneNumber = :phoneNumber",
      ScanIndexForward: false,
      FilterExpression: "#state = :st", // starred, archived, or neither
      ExpressionAttributeNames: {
        "#state": "state"
      },
      ExpressionAttributeValues: {
        ":phoneNumber": +phoneNumber
      }
    };
    params.ExpressionAttributeValues[":st"] = req.path.substring(req.path.lastIndexOf('/') + 1);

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
};

export default getList;
