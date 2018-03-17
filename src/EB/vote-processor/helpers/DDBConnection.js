const AWS = require('aws-sdk');

AWS.config.update({
  accessKeyId: process.env.AWS_ACCESS_KEY,
  secretAccessKey: process.env.AWS_SECRET,
  region: process.env.AWS_REGION_ID,
  maxRetries: 100
});

let DAX;
if(process.env.DAX_URL) {
  const AmazonDaxClient = require('amazon-dax-client');
  DAX = new AmazonDaxClient({
    endpoints: [process.env.DAX_URL],
    region: process.env.AWS_REGION_ID
  });
}

let connection;
if(DAX) {
  connection = new AWS.DynamoDB.DocumentClient({service: DAX});
} else {
  connection = new AWS.DynamoDB.DocumentClient({region: process.env.AWS_REGION_ID});
}

module.exports = connection;