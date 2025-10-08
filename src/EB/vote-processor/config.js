const config = {
  app: {
    env: process.env.NODE_ENV || 'local',
    port: process.env.PORT || 3000
  },
  aws: {
    accountId: process.env.AWS_ACCOUNT_ID,
    accessKeyId: process.env.AWS_ACCESS_KEY,
    secretAccessKey: process.env.AWS_SECRET,
    region: process.env.SERVERLESS_REGION,
    daxUrl: process.env.DAX_URL,
    broadcastSnsTopic: process.env.WSS_BROADCAST_SNS_TOPIC
  },
  redis: {
    host: process.env.CACHE_URL || '127.0.0.1',
    port: process.env.CACHE_PORT || 6379
  },
  sentry: {
    dsn: 'https://850e9d0d7469411e9a1360958711fbba@sentry.io/1788533'
  }
};

module.exports = config;
