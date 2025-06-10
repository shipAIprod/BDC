import AWS from 'aws-sdk';
import BallotError from '../../../lib/errors/BallotError';
AWS.config.update({
  accessKeyId: process.env.AWS_API_GW_ACCESS_KEY,
  secretAccessKey: process.env.AWS_API_GW_ACCESS_SECRET,
  region: process.env.SERVERLESS_REGION
});

const sns = new AWS.SNS();

const publish = async ({ topic, message }) => {
  try {
    console.log('publish', topic, message, `arn:aws:sns:${process.env.SERVERLESS_REGION}:${process.env.AWS_ACCOUNT_ID}:${topic}`);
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

export default {
  publish
};