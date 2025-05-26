const AWS = require('aws-sdk');

let DAX;
if (process.env.DAX_URL) {
  const AmazonDaxClient = require('amazon-dax-client');
  DAX = new AmazonDaxClient({
    endpoints: [process.env.DAX_URL],
    region: process.env.AWS_REGION_ID
  });
}

/**
 * @type {import('aws-sdk').DynamoDB.DocumentClient}
 */
let connection;
if (DAX) {
  connection = new AWS.DynamoDB.DocumentClient({service: DAX});
} else {
  connection = new AWS.DynamoDB.DocumentClient({region: process.env.AWS_REGION_ID});
}

module.exports = connection;
