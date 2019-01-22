import AWS from 'aws-sdk';

AWS.config.update({
  accessKeyId: process.env.AWS_API_GW_ACCESS_KEY,
  secretAccessKey: process.env.AWS_API_GW_ACCESS_SECRET,
  region: process.env.SERVERLESS_REGION
});

const cloudWatchLogs = new AWS.CloudWatchLogs();

const getSequenceToken = (category, cb) => {
  cloudWatchLogs.describeLogStreams({
    logGroupName: `ballot-${process.env.NODE_ENV}-events`,
    logStreamNamePrefix: category,
  }, (err, data) => {
    if (err || !data) {
      console.log('Failed getSequenceToken', err);
      return cb(err);
    }
    for(let i = 0; i < data.logStreams.length; ++i) {
      if(data.logStreams[i].logStreamName === category &&
         data.logStreams[i].uploadSequenceToken) {
        return cb(null, data.logStreams[i].uploadSequenceToken);
      }
    }
    return cb(true);
  });
};

const put = ({message, category}, cb) => {
  getSequenceToken(category, (err, sequenceToken) => {
    const params = {
      logEvents: [
        {
          message,
          timestamp: Date.now()
        }
      ],
      logGroupName: `ballot-${process.env.NODE_ENV}-events`,
      logStreamName: category,
    };
    if(sequenceToken) {
      params.sequenceToken = sequenceToken;
    }
    cloudWatchLogs.putLogEvents(params, (err, data) => {
      err && console.log('Failed putLogEvents', err);
      cb(err || null);
    });
  });
};

export default {
  put
};