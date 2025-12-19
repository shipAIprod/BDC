/**
 * CloudWatch Metrics Publisher
 * Publishes application metrics to AWS CloudWatch for monitoring
 *
 * Usage:
 * import cloudWatchMetrics from './monitoring/cloudwatch_metrics';
 * cloudWatchMetrics.recordRequestRate(150); // 150 requests/second
 */

import AWS from 'aws-sdk';

// Configure AWS credentials
if (process.env.AWS_API_GW_ACCESS_KEY && process.env.AWS_API_GW_ACCESS_SECRET) {
  AWS.config.update({
    accessKeyId: process.env.AWS_API_GW_ACCESS_KEY,
    secretAccessKey: process.env.AWS_API_GW_ACCESS_SECRET,
    region: process.env.SERVERLESS_REGION || 'us-east-2',
  });
} else if (process.env.AWS_ACCESS_KEY_ID && process.env.AWS_SECRET_ACCESS_KEY) {
  // Fallback to standard AWS env vars
  AWS.config.update({
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
    region: process.env.SERVERLESS_REGION || process.env.AWS_DEFAULT_REGION || 'us-east-2',
  });
}
// Otherwise, AWS SDK will use default credential chain (IAM role, ~/.aws/credentials, etc.)

const cloudwatch = new AWS.CloudWatch({
  region: process.env.SERVERLESS_REGION || process.env.AWS_DEFAULT_REGION || 'us-east-2',
});

const NAMESPACE = 'BallotApp/Performance';

/**
 * Record request rate metric
 * @param {number} requestsPerSecond - Current requests per second
 */
export const recordRequestRate = async (requestsPerSecond) => {
  try {
    await cloudwatch
      .putMetricData({
        Namespace: NAMESPACE,
        MetricData: [
          {
            MetricName: 'RequestsPerSecond',
            Value: requestsPerSecond,
            Unit: 'Count/Second',
            Timestamp: new Date(),
          },
        ],
      })
      .promise();
  } catch (error) {
    console.error('Error publishing CloudWatch metric:', error);
  }
};

/**
 * Record response time metric
 * @param {number} responseTimeMs - Response time in milliseconds
 * @param {string} endpoint - Endpoint path (optional, if not provided or 'all', no dimension is added)
 */
export const recordResponseTime = async (responseTimeMs, endpoint = null) => {
  try {
    const metricData = {
      MetricName: 'ResponseTime',
      Value: responseTimeMs,
      Unit: 'Milliseconds',
      Timestamp: new Date(),
    };

    // Only add dimension if endpoint is specified and not 'all'
    if (endpoint && endpoint !== 'all') {
      metricData.Dimensions = [
        {
          Name: 'Endpoint',
          Value: endpoint,
        },
      ];
    }

    await cloudwatch
      .putMetricData({
        Namespace: NAMESPACE,
        MetricData: [metricData],
      })
      .promise();
  } catch (error) {
    console.error('Error publishing CloudWatch metric:', error);
  }
};

/**
 * Record error rate metric
 * @param {number} errorCount - Number of errors
 */
export const recordErrorRate = async (errorCount) => {
  try {
    await cloudwatch
      .putMetricData({
        Namespace: NAMESPACE,
        MetricData: [
          {
            MetricName: 'ErrorCount',
            Value: errorCount,
            Unit: 'Count',
            Timestamp: new Date(),
          },
        ],
      })
      .promise();
  } catch (error) {
    console.error('Error publishing CloudWatch metric:', error);
  }
};

/**
 * Record system metrics (CPU, Memory)
 * @param {number} cpuPercent - CPU usage percentage
 * @param {number} memoryMB - Memory usage in MB
 */
export const recordSystemMetrics = async (cpuPercent, memoryMB) => {
  try {
    await cloudwatch
      .putMetricData({
        Namespace: NAMESPACE,
        MetricData: [
          {
            MetricName: 'CPUUtilization',
            Value: cpuPercent,
            Unit: 'Percent',
            Timestamp: new Date(),
          },
          {
            MetricName: 'MemoryUsage',
            Value: memoryMB,
            Unit: 'Megabytes',
            Timestamp: new Date(),
          },
        ],
      })
      .promise();
  } catch (error) {
    console.error('Error publishing CloudWatch metric:', error);
  }
};

export default {
  recordRequestRate,
  recordResponseTime,
  recordErrorRate,
  recordSystemMetrics,
};

