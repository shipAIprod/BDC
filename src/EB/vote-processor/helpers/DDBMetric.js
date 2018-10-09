const AWS        = require('aws-sdk');
const cloudwatch = new AWS.CloudWatch();

const putMetric = async (namespace, metricName, tableName, value) => {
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
  await cloudwatch.putMetricData(req).promise();
};

const putVoteMetric = async (count) => await putMetric('ballot', 'dynamodb_scaling_write_reqs_count', 'analytics-option-source', count);
const putResponseMetric = async (count) => await putMetric('ballot', 'dynamodb_scaling_write_reqs_count', 'user-info', count);
const putFeedbackMetric = async (count) => await putMetric('ballot', 'dynamodb_scaling_write_reqs_count', 'feedback', count);

module.exports = {
  put: {
    voteAnalytics: putVoteMetric,
    userInfo: putResponseMetric,
    feedback: putFeedbackMetric
  }
};