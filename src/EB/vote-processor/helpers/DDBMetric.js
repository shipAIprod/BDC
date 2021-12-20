const AWS = require('aws-sdk');
const { isUndefined } = require('lodash');

const cloudwatch = new AWS.CloudWatch();
const namespace = 'ballot';
const metricName = 'dynamodb_scaling_write_reqs_count';

const putMetric = async ({ GSIName = '', tableName, value }) => {
  const dimensions = [];
  if (GSIName.length) {
    dimensions.push({
      Name: 'GlobalSecondaryIndexName',
      Value: GSIName,
    });
  }
  dimensions.push({
    Name: 'TableName',
    Value: tableName,
  });

  await cloudwatch
    .putMetricData({
      MetricData: [
        {
          MetricName: metricName,
          Dimensions: dimensions,
          StorageResolution: 1,
          Timestamp: new Date(),
          Unit: 'Count',
          Value: value,
        },
      ],
      Namespace: namespace,
    })
  .promise();
};

const putMetrics = async ({ tableName, GSINames }, value) => {
  if (!isUndefined(GSINames) && Array.isArray(GSINames)) {
    await Promise.all(
      GSINames.map((GSIName) => putMetric({ GSIName, tableName, value })),
    );
  }
};

module.exports = {
  put: putMetrics,
};
