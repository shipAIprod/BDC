const AWS = require('aws-sdk');
const config = require('../../../config/config.json');

const args = process.argv;
const environment = args.indexOf('--env') !== -1 ? args[args.indexOf('--env') + 1] : 'development';
const {
  AWS_ACCESS_KEY,
  AWS_SECRET,
  SERVERLESS_REGION
} = config[environment];

console.log('AWS_ACCESS_KEY', AWS_ACCESS_KEY);
AWS.config.update({
  accessKeyId: AWS_ACCESS_KEY,
  secretAccessKey: AWS_SECRET,
  region: SERVERLESS_REGION,
  maxRetries: 30
});

const connection = new AWS.DynamoDB.DocumentClient({
  region: SERVERLESS_REGION
});

module.exports = connection;