const AWS = require('aws-sdk');

// Configure AWS with the correct region
AWS.config.update({
  region: process.env.SERVERLESS_REGION
});

const sns = new AWS.SNS();
const BallotError = require('./BallotError');

const publish = async ({ topic, message }) => {
  try {
    return await sns.publish({
      Message: JSON.stringify(message),
      TopicArn: `arn:aws:sns:${process.env.SERVERLESS_REGION}:${process.env.AWS_ACCOUNT_ID}:${topic}`,
    }).promise();
  } catch (e) {
    throw new BallotError({
      message: e,
      id: 'SNS_PUBLISH',
      statusCode: 500
    });
  }
};

module.exports = {
  publish
};