import AWS from 'aws-sdk';

AWS.config.update({
  accessKeyId: process.env.AWS_API_GW_ACCESS_KEY,
  secretAccessKey: process.env.AWS_API_GW_ACCESS_SECRET,
  region: process.env.SERVERLESS_REGION
});

const cloudWatchLogs = new AWS.CloudWatchLogs();

const getSequenceToken = async (category) => {
  const { logStreams } = await cloudWatchLogs.describeLogStreams({
    logGroupName: `ballot-${process.env.NODE_ENV}-events`,
    logStreamNamePrefix: category,
  }).promise();
  for(const logStream of logStreams) {
    if(logStream.logStreamName === category &&
       logStream.uploadSequenceToken) {
      return logStream.uploadSequenceToken;
    }
  }
  return null;
};

const put = async ({ message, category, sequenceToken }) =>
  cloudWatchLogs.putLogEvents({
    logEvents: [
      {
        message,
        timestamp: Date.now()
      }
    ],
    logGroupName: `ballot-${process.env.NODE_ENV}-events`,
    logStreamName: category,
    sequenceToken: sequenceToken || await getSequenceToken(category)
  }).promise();

export default {
  put
};