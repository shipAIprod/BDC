const AWS = require('aws-sdk');
const sns = new AWS.SNS();
const BallotError = require('./BallotError');

const publish = async ({ topic, message }) => {
  const chain = new AWS.CredentialProviderChain();
  chain.resolve((err, creds) => {
    if (err) {
      console.error('🔴 No se pudieron cargar las credenciales:', err);
    } else {
      console.log('✅ Tipo de credenciales usadas:', creds.constructor.name);
    }
  });
  try {
    return await sns.publish({
      Message: JSON.stringify(message),
      TopicArn: `arn:aws:sns:${process.env.AWS_REGION_ID}:${process.env.AWS_ACCOUNT_ID}:${topic}`,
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