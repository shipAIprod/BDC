const AWS = require('aws-sdk');

AWS.config.update({
  accessKeyId: process.env.AWS_ACCESS_KEY,
  secretAccessKey: process.env.AWS_SECRET,
  region: process.env.SERVERLESS_REGION,
  maxRetries: 30
});

let DAX;
if (process.env.DAX_URL) {
  const AmazonDaxClient = require('amazon-dax-client');
  DAX = new AmazonDaxClient({
    endpoints: [process.env.DAX_URL],
    region: process.env.SERVERLESS_REGION
  });
}

/** @type {import('aws-sdk').DynamoDB.DocumentClient} */
let connection;
if (DAX) {
  connection = new AWS.DynamoDB.DocumentClient({service: DAX});
} else {
  connection = new AWS.DynamoDB.DocumentClient({region: process.env.SERVERLESS_REGION});
}

export default connection;