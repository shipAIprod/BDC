const AWS = require('aws-sdk');

AWS.config.update({
  accessKeyId: 'AKIAJA3A3IV4IFGVOSQA',
  secretAccessKey: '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',
  region: 'us-west-1',
  maxRetries: 30
});

const connection = new AWS.DynamoDB.DocumentClient({region: 'us-west-1'});
const a = 10;

connection.update({
  TableName: 'user-info',
  Key: {
    userId: 1
  },
  UpdateExpression: "set planLimit = planLimit + :pL, notification = :notificationObj",
  ExpressionAttributeValues: {
    ":pL": a,
    ":notificationObj": {}
  },
  ReturnValues: "ALL_NEW"
}, function(err, data) {
  console.log('response', err, data);
});

