
const AWS = require('aws-sdk');

AWS.config.update({
  accessKeyId: "AKIAJA3A3IV4IFGVOSQA",
  secretAccessKey: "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",
  "region": "us-east-1"
});
const connection = new AWS.DynamoDB.DocumentClient({region: 'us-east-1'});

export default connection;
