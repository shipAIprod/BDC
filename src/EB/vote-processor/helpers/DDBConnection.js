const AWS = require('aws-sdk');

const {
  aws: {
    accessKeyId,
    secretAccessKey,
    region,
    daxUrl
  }
} = require('../config');

AWS.config.update({
  accessKeyId,
  secretAccessKey,
  region,
  maxRetries: 100
});

/** @type {import('aws-sdk').DynamoDB.DocumentClient} */
let connection;

if (daxUrl) {
  // eslint-disable-next-line
  const AmazonDaxClient = require('amazon-dax-client');
  const DAX = new AmazonDaxClient({ endpoints: [daxUrl], region });
  connection = new AWS.DynamoDB.DocumentClient({ service: DAX });
} else {
  connection = new AWS.DynamoDB.DocumentClient({ region });
}

module.exports = connection;