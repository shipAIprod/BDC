const AWS = require('aws-sdk');

const BallotError = require('../../BallotError');
const {
  aws: {
    accountId,
    region
  }
} = require('../../../config');

AWS.config.update({ region });

const sns = new AWS.SNS();

const publish = async ({ topic, message }) => {
  try {
    return await sns
      .publish({
        Message: JSON.stringify(message),
        TopicArn: `arn:aws:sns:${region}:${accountId}:${topic}`,
      })
      .promise();
  } catch (err) {
    throw new BallotError({
      message: err,
      id: 'SNS_PUBLISH',
      statusCode: 500
    });
  }
};

module.exports = {
  publish
};