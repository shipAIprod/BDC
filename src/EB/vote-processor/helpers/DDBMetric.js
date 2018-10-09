const AWS        = require('aws-sdk');
const cloudwatch = new AWS.CloudWatch();

const putMetric = (namespace, metricName, tableName, value, cb = () => {}) => {
  let req = {
    MetricData: [
      {
        MetricName: metricName,
        Dimensions: [
          {
            Name: 'TableName',
            Value: tableName
          }
        ],
        Timestamp: new Date,
        Unit: 'Count',
        Value: value
      }
    ],
    Namespace: namespace
  };
  cloudwatch.putMetricData(req, cb);
};

const putBallotMetric = (tableName) => (count, cb) => putMetric('ballot', 'dynamodb_scaling_write_reqs_count', tableName, count, cb);
const putVoteMetric = (count, cb) => putBallotMetric('analytics-option-source')(count, cb);
const putResponseMetric = (count, cb) => putBallotMetric('user-info')(count, cb);
const putFeedbackMetric = (count, cb) => putBallotMetric('feedback')(count, cb);

module.exports = {
  put: {
    voteAnalytics: putVoteMetric,
    userInfo: putResponseMetric,
    feedback: putFeedbackMetric
  }
};