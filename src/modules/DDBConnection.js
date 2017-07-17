import config from '../config/environment';
const AWS = require('aws-sdk');

AWS.config.update({
  accessKeyId: process.env.AWS_ACCESS_KEY,
  secretAccessKey: process.env.AWS_SECRET,
  "region": config.SERVERLESS_REGION
});
const connection = new AWS.DynamoDB.DocumentClient({region: config.SERVERLESS_REGION});

export default connection;
