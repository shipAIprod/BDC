const AWS        = require('aws-sdk');
const cloudwatch = new AWS.CloudWatch();
const namespace = 'ballot';
const metricName = 'dynamodb_scaling_write_reqs_count';

const putMetrics = ({tableName, GSINames}, value) => {
  const putMetric = (GSIName = '') => {
    const dimensions = [];
    if(GSIName.length) {
      dimensions.push({
        Name: 'GlobalSecondaryIndexName',
        Value: GSIName
      });
    }
    dimensions.push({
      Name: 'TableName',
      Value: tableName
    });
    let req = {
      MetricData: [
        {
          MetricName: metricName,
          Dimensions: dimensions,
          StorageResolution: 1,
          Timestamp: new Date,
          Unit: 'Count',
          Value: value
        }
      ],
      Namespace: namespace
    };
    cloudwatch.putMetricData(req, () => {});
  };
  putMetric();
  if(typeof GSINames !== 'undefined' &&
     Array.isArray(GSINames)) {
    for(let i = 0; i < GSINames.length; ++i) {
      putMetric(GSINames[i]);
    }
  }
};

module.exports = {
  put: putMetrics
};