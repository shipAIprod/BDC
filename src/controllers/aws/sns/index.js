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
    // const topicArn = `arn:aws:sns:${process.env.SERVERLESS_REGION}:${process.env.AWS_ACCOUNT_ID}:${topic}`;
    const topicArn = 'arn:aws:sns:us-east-2:816768290796:engage-events-staging';
    console.log('publish-------', topic, message, topicArn);
    return await sns.publish({
      Message: JSON.stringify(message),
      TopicArn: topicArn,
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